"""GitHub Release backup/recovery for the Prime Schools Portal."""
from __future__ import annotations
import json, os, time, urllib.error, urllib.parse, urllib.request

API = "https://api.github.com"
TAG_DEFAULT = "prime-portal-live-backup"
INTERVAL_SECONDS = 60
RETRY_SECONDS = 20

def _config():
    token = os.environ.get("GITHUB_BACKUP_TOKEN", "").strip()
    repo = os.environ.get("GITHUB_BACKUP_REPOSITORY", "KenyaBow/bow").strip().strip("/")
    tag = os.environ.get("GITHUB_BACKUP_RELEASE_TAG", TAG_DEFAULT).strip()
    if not token or not repo or "/" not in repo:
        return None
    return token, repo, tag

def _request(url, token, method="GET", payload=None, data=None, content_type=None):
    headers = {
        "Accept": "application/vnd.github+json",
        "Authorization": f"Bearer {token}",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "Prime-Portal-Backup/1.0",
    }
    if payload is not None:
        data = json.dumps(payload).encode("utf-8")
        content_type = "application/json"
    if content_type:
        headers["Content-Type"] = content_type
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=90) as response:
            return response.status, response.read(), response.headers
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", "replace")[:1200]
        raise RuntimeError(f"GitHub API {method} {url}: HTTP {exc.code}: {detail}") from exc

def _release(token, repo, tag):
    url = f"{API}/repos/{repo}/releases/tags/{urllib.parse.quote(tag, safe='')}"
    try:
        _, raw, _ = _request(url, token)
        return json.loads(raw.decode("utf-8"))
    except RuntimeError as exc:
        if "HTTP 404" in str(exc):
            return None
        raise

def upload_backup(path, logger=None):
    cfg = _config()
    if not cfg:
        if logger: logger.info("GitHub backup disabled: configure GITHUB_BACKUP_TOKEN.")
        return False
    token, repo, tag = cfg
    release = _release(token, repo, tag)
    if release is None:
        _, raw, _ = _request(
            f"{API}/repos/{repo}/releases", token, "POST",
            {"tag_name": tag, "name": "Prime Portal automatic data backup",
             "body": "Automated encrypted-transport backup archive. Keep this release private by keeping the repository private.",
             "draft": False, "prerelease": False})
        release = json.loads(raw.decode("utf-8"))
    # Upload the new complete snapshot first. Only after GitHub confirms the
    # upload do we remove older snapshots, so a failed upload never deletes
    # the last known-good recovery point.
    asset_name = os.path.basename(path)
    upload_url = release["upload_url"].split("{", 1)[0]
    url = upload_url + "?" + urllib.parse.urlencode({"name": asset_name})
    with open(path, "rb") as handle:
        _request(url, token, "POST", data=handle.read(), content_type="application/zip")
    for asset in release.get("assets", []):
        if asset.get("name", "").startswith("prime-institution-full-portal-") and asset.get("name", "").endswith(".zip"):
            _request(asset["url"], token, "DELETE")
    if logger: logger.info("GitHub backup uploaded successfully: %s", asset_name)
    return True

def download_latest_backup(destination, logger=None):
    cfg = _config()
    if not cfg:
        if logger: logger.error("GitHub recovery unavailable: GITHUB_BACKUP_TOKEN is missing or repository configuration is invalid.")
        return False
    token, repo, tag = cfg
    release = _release(token, repo, tag)
    if not release:
        if logger: logger.warning("GitHub recovery: release tag '%s' does not exist yet in %s.", tag, repo)
        return False
    assets = [a for a in release.get("assets", []) if a.get("name", "").startswith("prime-institution-full-portal-") and a.get("name", "").endswith(".zip")]
    if not assets:
        if logger: logger.warning("GitHub recovery: release '%s' exists in %s but has no full-portal ZIP asset yet.", tag, repo)
        return False
    asset = max(assets, key=lambda a: a.get("created_at", ""))
    headers = {
        "Accept": "application/octet-stream",
        "Authorization": f"Bearer {token}",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "Prime-Portal-Backup/1.0",
    }
    req = urllib.request.Request(asset["url"], headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=120) as response:
            raw = response.read()
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", "replace")[:1200]
        raise RuntimeError(f"GitHub backup asset download failed: HTTP {exc.code}: {detail}") from exc
    with open(destination, "wb") as handle:
        handle.write(raw)
    if logger: logger.info("Downloaded GitHub recovery archive: %s", asset["name"])
    return True

def run_backup_loop(app, create_backup):
    """One daemon loop per process; create_backup returns a local ZIP path."""
    last_success = 0.0
    while True:
        time.sleep(15)
        if time.time() - last_success < INTERVAL_SECONDS:
            continue
        path = None
        try:
            with app.app_context():
                path = create_backup()
                if upload_backup(path, app.logger):
                    last_success = time.time()
        except Exception:
            app.logger.exception("GitHub automatic backup failed; it will retry.")
        finally:
            if path:
                try: os.unlink(path)
                except OSError: pass
