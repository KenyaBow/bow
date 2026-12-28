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

For optional automated first-admin provisioning on a brand-new school installation, the app can read `ADMIN_NAME`, `ADMIN_USERNAME` and `ADMIN_PASSWORD`. These are for a real school's first administrator only; they are not needed for the separate Portals business owner console. Otherwise, create the school's first administrator through `/register`.

The app uses its existing `SECRET_KEY` setting for signed sessions. If it is not supplied, the app generates a secret file in the runtime data directory. A persistent disk keeps that secret stable across restarts. Never commit `.env`, `secret.key`, a database, or a real school backup.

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

The root route (`/`) is the public, indexable Portals by Toror business website for the custom domain `portal.kenyanschools.co.ke`. It presents website design, school portals, mobile applications and custom software services.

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

Attach `portal.kenyanschools.co.ke` to the Render web service under Settings → Custom Domains, then create the exact DNS record and target Render provides. The public site uses this singular subdomain as its canonical hostname, sitemap location and QR destination.


## Portals by Toror — business site and owner console

The public business front door is served from `/`. Public service pages include website design, custom software development, mobile app development, school software projects and Prime school portal plans. The owner console is available at `/owner`.

### Render environment variables for the owner console

Add exactly these two new variables in the Render service environment:

- `PORTALS_ADMIN_NAME` — the owner sign-in name.
- `PORTALS_ADMIN_PASSWORD` — a long, unique password. Store it only in Render's environment settings; never commit it to GitHub.

The app already uses its existing Flask `SECRET_KEY` mechanism to sign sessions. No separate owner API key is required. The owner console fails closed when either owner variable is missing, limits repeated failed sign-ins, and expires owner sessions after eight hours. After setting both variables, redeploy and visit `/owner`.

### Owner console functions

- Public page-view totals, approximate unique browsers and top pages. These are first-party estimates, not Google Analytics metrics.
- Project enquiries, package/estimator details and a lead-to-quotation status pipeline.
- WhatsApp contacts submitted with consent, plus contacts entered by the owner.
- Download and restore of the **Portals business database only**.

The public form creates project enquiries; it does not charge a customer or record a verified payment. Connect a payment provider and a server-side payment webhook before treating accepted requests as paid orders.

The business CRM database is stored as `portals_business.sqlite3` under the configured data directory. It is intentionally separate from Prime's `school.db`; the owner backup/restore screen does not export or replace school records.

For persistent production data on Render, attach a persistent disk mounted at `/var/data` or set `DATA_DIR` to the writable persistent mount path. The site can run without it, but the database and uploaded files in an ephemeral instance directory may be lost on restart/redeploy.

### SEO and indexing

The public service pages, portfolio and Prime plan selector are crawlable and listed in `sitemap.xml`. The owner console and synthetic school/role demonstrations are marked noindex through response headers; robots.txt does not block those URLs, allowing crawlers to read the noindex directives. The owner console and live school administration routes are not public marketing pages. Fictional sample-school pages and read-only role-demo pages remain accessible but use `noindex,follow` to avoid presenting sample data as a real institution or creating large numbers of near-duplicate search result pages.

After deployment, verify the canonical domain in Google Search Console, submit `https://portal.kenyanschools.co.ke/sitemap.xml`, and use URL Inspection for the homepage and core service pages. Search ranking and indexing timing are controlled by search engines and cannot be guaranteed by site code.


## Expanded search architecture (December 2026)

The primary canonical host is `https://portal.kenyanschools.co.ke/` (singular). The optional `PORTALS_PUBLIC_BASE_URL` environment variable can override this if the production domain changes; it is not required for the current domain. Update the Render custom domain and DNS to match the selected canonical host.

Public, indexable service and buying-guide pages:
- `/` — broad digital development hub: websites, school portals, mobile applications and custom software.
- `/website-design-kenya` — business website design and web development.
- `/pricing-kenya` — website, app and software project pricing methodology, with school-portal guide rates separated clearly.
- `/mobile-app-development` — Android, PWA and mobile product development.
- `/custom-software-development-kenya` — custom business and institutional systems.
- `/school-projects` — software project guidance and development support.
- `/school-portals` — dedicated school website and Prime portal hub.
- `/school-management-system-price-kenya` — school portal price and ownership-cost guide.
- `/mpesa-school-fee-collection` — scoped payment integration and reconciliation guide.
- `/cbc-report-card-software-kenya` — assessment and reporting configuration guide.
- `/school-website-design-kenya` — dedicated school website design page.
- `/prime` — Prime plan selector and public role-preview entry point.

The site intentionally avoids keyword-stuffed meta keywords, fake testimonials, unsupported NEMIS or Ministry approval claims, mass-generated county doorway pages and artificial sitewide link exchanges. The visible content explains actual services, limits and requirements. Structured data describes the organisation, website and service pages; it does not guarantee rich results or rankings.

Search-intent clusters are assigned to distinct, useful pages rather than repeated as a keyword list:
- General web development: website design, web developer, e-commerce websites and web applications in Kenya (`/website-design-kenya`).
- Mobile products: Android applications, installable web apps and app development (`/mobile-app-development`).
- Bespoke systems: custom business software, dashboards, workflow automation and integrations (`/custom-software-development-kenya`).
- Education software: school portals, school management system prices, school websites, CBC/CBE reporting and M-Pesa fee workflows (the `/school-*`, `/cbc-*` and `/mpesa-*` pages).
- Project support: school and college software-project development (`/school-projects`).

Google's current generative-search guidance says standard SEO remains relevant; it does not require a special AI markup file or a separate keyword page for every query variation. This project uses crawlable HTML, clear page titles, internal links, canonical URLs, structured data where appropriate, and useful content written for the relevant buyer intent.

Google Search Console steps:
1. Verify `portal.kenyanschools.co.ke` (or the `kenyanschools.co.ke` Domain property) in Search Console.
2. Submit `https://portal.kenyanschools.co.ke/sitemap.xml`.
3. Use URL Inspection for the homepage and each core service page, then request indexing where available.
4. Monitor the Performance report for query impressions, clicks, CTR and landing pages; improve pages using real search terms and enquiry data.
5. Monitor Core Web Vitals and mobile usability. Good field targets are LCP ≤ 2.5s, INP < 200ms and CLS < 0.1; check real-user field data in Search Console rather than assuming a local test proves this.

Cross-linking with KenyanSchools should be editorial and useful: add a contextual "School website and management portal" link in relevant school-owner, school-profile and directory areas where it helps users. Do not add thousands of repetitive keyword anchors or reciprocal links purely to manipulate ranking. Only publish client logos, case studies, testimonials, performance numbers and integration claims that can be substantiated and approved.

Suggested contextual link for KenyanSchools (add only where relevant to a school owner or institution administrator):

```html
<a href="https://portal.kenyanschools.co.ke/school-portals">
  Explore school website and management portal options
</a>
```

A useful placement is a school-owner help area, a claim/manage-school workflow, or an article explaining how institutions can improve their online presence. Avoid injecting the same commercial link into every public school profile where it does not help parents; prioritise relevance and user intent.
