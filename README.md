# Prime Schools Portal

Prime Schools Portal is a Flask-based school management application for schools and learning institutions. The repository contains the portal application and a public, password-free product preview for the Basic, VIP and VVIP experiences.

## Public plan previews

The previews are separate from live school workspaces and are available without creating an account:

- `/prime/basic` — Basic experience
- `/prime/vip` — VIP experience
- `/prime/vvip` — VVIP experience
- `/prime/<plan>/<role>` — open a role preview, for example `/prime/vip/teacher` or `/prime/vvip/finance`

The preview includes Admin, Teacher, Student, Parent, Finance, ICT, Librarian, Reception and Driver workspaces. Each plan exposes only its configured modules. Preview pages use fictional sample data, are read-only, and do not read or modify the live school database. Direct requests for modules outside the selected plan or role are rejected.

### Plan structure

- **Basic:** core school dashboard, learners, attendance, assignments, results, notices and timetable.
- **VIP:** Basic plus finance, communication, library, transport, staff directory and analytics.
- **VVIP:** VIP plus e-learning, examinations, admissions, reception, ICT controls, AI assistant, backups, leadership, groups, calendar and workforce operations.

The entitlement map is centralised in `app.py` under `PRIME_FEATURES`, so plan allocation can be adjusted in one place.

## Local setup

Python 3.11 or newer is recommended.

```bash
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS / Linux: source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

Open `http://127.0.0.1:5000/` to explore the Portals by Toror business website. Open `/prime` for the Basic, VIP and VVIP portal plan selector. The live school sign-in remains at `/login`; the original institution sign-in page is retained at `/school-home`.

## First school administrator setup

A fresh installation creates an empty database at runtime; no school database, user list, password hashes or secret key is committed to GitHub. Open `/register` on the first deployment to create the first administrator. The registration route closes once administrator authentication has been initialized.

For automated first-admin provisioning, set all of these environment variables before startup:

- `ADMIN_NAME`
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`

Set `SECRET_KEY` to a long, random value in the deployment environment. If it is not supplied, the app generates a local secret key in the runtime data directory. Never commit `.env`, `secret.key`, a database, or a real school backup.

## Deployment

The repository includes `Procfile` and `render.yaml` for Gunicorn-based deployment. The start command is `gunicorn app:app`. Install dependencies with `pip install -r requirements.txt`.

For a live school installation, configure persistent storage for the SQLite database and uploads. On Render, mount a persistent disk at `/var/data` so the app can use it for its runtime database and files. Do not use an ephemeral filesystem for production school records. Use HTTPS and set `SECRET_KEY`; also configure `COOKIE_SECURE=1` when deploying behind HTTPS outside Render.

## Security model

- Public Prime previews are password-free because they are read-only and use synthetic data only.
- Real school users, student records, parent records, fees, payment records, backups and administrative actions remain behind the existing authentication and role-permission checks.
- Do not disable authentication globally or point public preview routes at a production school's database.
- Demo forms and actions are not connected to live data or payment processing.
- No demo accounts or default passwords are seeded into the live school database. Public plan previews are served from fictional sample data maintained separately in the preview code.

## KenyanSchools integration

KenyanSchools can link to `/prime` or directly to any of the three plan routes. School requests, subscription billing, domain allocation and provisioning can remain managed by KenyanSchools, while this repository stays independently deployable as the Prime portal application.


## Portals by Toror public business site

The root route (`/`) is the public, indexable Portals by Toror business website for the custom domain `portals.kenyanschools.co.ke`. It presents website design, school portals, mobile applications and custom software services.

Public pages:
- `/` — Portals by Toror business homepage and school portal guide calculator.
- `/mobile-app-development` — dedicated mobile application service page.
- `/school-projects` — software and school project service page.
- `/school-preview` — fictional public-facing school website sample (noindex).
- `/prime` — Basic, VIP and VVIP Prime Schools Portal plan selector.
- `/prime/<tier>/<role>` — read-only role demonstrations using synthetic sample records.

The public calculator uses the KenyanSchools portal calculator starter estimates (not a live database sync): Basic KES 25,000, VIP KES 55,000, VVIP KES 95,000, annual hosting/maintenance KES 9,000, 50% initial deposit guide and the existing calculator add-on values. These are guide estimates only; confirm current rates and scope before quoting.

SEO endpoints: `/robots.txt` and `/sitemap.xml`. The business homepage and service pages are indexable. The public sample school website and role-specific portal demonstrations are intentionally noindex.

The public-facing school sample and Prime role previews do not expose live accounts. Production school workflows retain their normal authentication.


### Custom domain

Attach `portals.kenyanschools.co.ke` to the Render web service under Settings → Custom Domains, then create the exact DNS record and target Render provides. The public site uses this plural subdomain as its canonical hostname, sitemap location and QR destination.
