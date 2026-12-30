# A11yPulse – Accessibility Audit Platform

A full-stack web accessibility auditing platform powered by **Next.js**, **Express**, **MongoDB**, **Playwright**, **axe-core**, and an isolated **Docker + Squid proxy** scanning architecture.

---

## Live Demo

- **Frontend (Cloudflare Workers):** [https://a11ypulse.redlabel182004.workers.dev](https://a11ypulse.redlabel182004.workers.dev)
- **Backend API (Render):** [https://accessibility-audit-platform-oba8.onrender.com](https://accessibility-audit-platform-oba8.onrender.com)
- **Source Repository:** [https://github.com/redlabel18/accessibility-audit-platform](https://github.com/redlabel18/accessibility-audit-platform)

> **Free-tier notice:** This demo runs on free-tier hosting (Cloudflare Workers Free, Render Free, and MongoDB Atlas M0) for project demonstration purposes and does not provide production-grade availability, SLA, or security guarantees. The Render Free backend may sleep after periods of inactivity, so the first request after idle time can experience a cold start delay.

---

## Project Overview

Many websites ship accessibility barriers—missing landmarks, unlabeled controls, invalid semantics, or structural defects—that exclude users relying on assistive technologies. Manual checks are slow and easy to miss, while running an automated headless browser directly inside a public web API exposes the server to Server-Side Request Forgery (SSRF) and resource-exhaustion risks.

**A11yPulse** solves both problems by pairing a clean SaaS dashboard with a **security-hardened, asynchronous scanning pipeline**:

- Users register, sign in with HTTP-only session cookies, and submit public HTTP/HTTPS URLs for auditing.
- The Express API validates the URL, records a queued job in MongoDB, and returns `202 Accepted` immediately.
- An in-process background queue dispatches one scan at a time to a separate, hardened Playwright/Chromium **scanner worker** on an internal Docker network.
- All outbound browser traffic from the scanner is forced through a **Squid egress proxy** configured with ACL rules that restrict ports (`80`/`443`), block configured internal domains (`localhost`, `.local`, `.internal`), and deny explicitly listed IPv4/IPv6 prefixes.
- **axe-core** analyzes the loaded page, normalizes violations by severity, and stores structured findings (rule ID, description, help text/URL, affected selectors, HTML snippets, and failure summaries) in MongoDB.
- The Next.js dashboard polls scan progress live and renders real metrics, severity charts, searchable violation reports, and client-side JSON/CSV exports.

---

## Key Features

- **Cookie-Based Authentication**: Register, login, session verification (`GET /api/auth/me`), and logout using HTTP-only JWT cookies (`SameSite=Lax`). No JWTs are stored in `localStorage` or `sessionStorage`.
- **Same-Origin API Proxying**: Next.js `rewrites()` proxies `/api/*` and `/api/health` to the Express API, keeping browser requests same-origin and avoiding cross-site cookie issues.
- **Dashboard Analytics**: Displays KPIs (total, completed, in-progress, failed scans, total violations, affected nodes), a severity distribution donut chart, a scan activity area chart, and recent scans—all computed directly from real backend `GET /api/scans` data.
- **Asynchronous Scan Queue & Live Progress**: Background polling dispatcher with stale-lock recovery, attempt tracking (`MAX_ATTEMPTS = 3`), exponential backoff retries, live progress stepper, and retry countdowns.
- **Detailed Violation Reports**:
  - Grouped by actual axe-core impact (`critical`, `serious`, `moderate`, `minor`, `unknown`).
  - Expandable finding cards with rule ID, description, help text, external remediation URL, CSS selector targets, copyable HTML snippets, and failure summaries.
  - Real-time search, severity filter pills, sorting, and client-side **JSON** / **CSV** exports (with CSV formula-injection neutralization).
  - No synthetic or invented accessibility scores.
- **Scan History & Details**: Filterable, sortable, paginated history table with quick re-scan actions and individual scan lifecycle views (timestamps, queue metadata, severity bar chart, and findings preview).
- **Profile & Settings**: Displays the authenticated account (`id`, `name`, `email`), session verification, logout, browser-local polling/auto-redirect preferences, and clearly marked read-only notices for features without backend endpoints yet.
- **Responsive Dark SaaS UI**: Deep navy/charcoal theme with electric blue and violet accents, collapsible desktop sidebar, mobile navigation drawer, keyboard focus indicators, and reduced-motion support.

---

## Screenshots

> Screenshots have not been added to the repository yet. Replace these placeholders with actual captures once ready.

| View | Preview |
| --- | --- |
| Login & Registration | _[Add screenshot placeholder]_ |
| Dashboard Overview | _[Add screenshot placeholder]_ |
| Live Scan Progress | _[Add screenshot placeholder]_ |
| Accessibility Report & Findings | _[Add screenshot placeholder]_ |
| Scan History | _[Add screenshot placeholder]_ |
| Mobile Navigation & Responsive View | _[Add screenshot placeholder]_ |

---

## Technology Stack

### Frontend (`client/`)
- **Next.js `16.5.3`** (App Router, Turbopack, `cacheComponents`, `partialPrefetching`)
- **React `19.3.1`** & **TypeScript `6.0.3`**
- **Tailwind CSS `4.3.3`** (`@tailwindcss/turbopack`)
- **Radix UI** (`radix-ui` unified package) with **shadcn/ui** component patterns (`class-variance-authority`, `clsx`, `tailwind-merge`)
- **Lucide React** (icons)
- **Recharts `3.11.3`** (charts)
- **React Hook Form** + **Zod** + **`@hookform/resolvers`** (form state & validation)
- **Sonner** (toast notifications)
- **date-fns** (date/time formatting)
- **ESLint `10`** (`eslint-config-next`)

### Backend (`server/`)
- **Node.js `22`** (Docker runtime; Node.js with npm locally)
- **Express `5.3.0`** (REST API & internal scanner worker HTTP server)
- **MongoDB** with **Mongoose `9.13.6`** (ODM)
- **jsonwebtoken `9.0.3`** & **bcryptjs `3.0.3`** (auth & password hashing, 12 rounds)
- **cookie-parser**, **cors**, **dotenv**, **ipaddr.js**
- **nodemon** (local development)

### Accessibility Scanner (`server/services/scanner/`)
- **Playwright `1.66.1`** (headless Chromium automation)
- **`@axe-core/playwright` `4.14.1`** (automated WCAG/accessibility analysis)

### Infrastructure & Containerization
- **Docker** & **Docker Compose** (3-service stack: `api`, `scanner`, `egress-proxy`)
- **Squid Proxy** (`ubuntu/squid:latest`) for strict outbound HTTP/HTTPS egress filtering
- Segmented Docker networks: `accessibility-app-net` (bridge), `accessibility-scanner-net` (internal only), `accessibility-proxy-egress` (proxy outbound)

---

## System Architecture

```mermaid
flowchart LR
    Browser["User Browser"]
    Next["Next.js Frontend<br/>(client/ :3000)"]
    API["Express API Server<br/>(accessibility-api :5000)"]
    DB[("MongoDB<br/>(Users, Scans, Findings)")]
    Queue["Background Scan Queue<br/>(in-process dispatcher)"]
    Scanner["Isolated Scanner Worker<br/>(accessibility-scanner :5100)"]
    Proxy["Squid Egress Proxy<br/>(accessibility-egress-proxy :3128)"]
    Target["Public Target Website<br/>(HTTP/HTTPS :80 / :443)"]

    Browser -->|"HTTP-only cookie (token)"| Next
    Next -->|"Same-origin /api/* rewrite"| API
    API -->|"Mongoose ODM"| DB
    API --> Queue
    Queue -->|"Poll pending scans (2s)"| DB
    Queue -->|"POST /internal/scan<br/>(Bearer SCANNER_WORKER_TOKEN)"| Scanner
    Scanner -->|"Playwright + Chromium<br/>(forced proxy)"| Proxy
    Proxy -->|"Public unicast only"| Target
    Scanner -->|"axe-core results"| Queue
    Queue -->|"Save Scan summary & Findings"| DB
```

**Network isolation (`docker-compose.yml`)**:
- `accessibility-app-net`: Bridges host-exposed API (`127.0.0.1:5000:5000`).
- `accessibility-scanner-net` (`172.30.0.0/24`, `internal: true`): Connects `api`, `scanner` (`172.30.0.3`), and `egress-proxy` (`172.30.0.4`). The scanner has **no direct internet access**.
- `accessibility-proxy-egress` (`172.31.0.0/24`): Allows only `egress-proxy` (`172.31.0.2`) to reach public websites.

---

## Deployment Architecture

The hosted demo splits the web application, API server, and database across free-tier cloud services:

```mermaid
flowchart LR
    Browser["User Browser"]
    Worker["Next.js Frontend<br/>(Cloudflare Workers – Free)"]
    Render["Express.js Backend API<br/>(Render – Free)"]
    Atlas[("MongoDB Atlas M0<br/>(Users, Scans, Findings)")]

    Browser -->|"HTTPS"| Worker
    Worker -->|"Same-origin /api/* rewrite"| Render
    Render -->|"Mongoose ODM"| Atlas
```

- **Frontend (Cloudflare Workers):** Serves the Next.js application built with OpenNext (`@opennextjs/cloudflare`) and Wrangler at [https://a11ypulse.redlabel182004.workers.dev](https://a11ypulse.redlabel182004.workers.dev). Same-origin `/api/*` rewrites forward API traffic to the backend.
- **Backend (Render):** Hosts the Express.js REST API at [https://accessibility-audit-platform-oba8.onrender.com](https://accessibility-audit-platform-oba8.onrender.com). Because this service uses the Render Free tier, it may spin down after inactivity and experience a cold start delay on the next incoming request.
- **Database (MongoDB Atlas M0):** Provides managed cloud MongoDB storage for user accounts, scan records, and accessibility findings.
- **Isolated Scanner:** The full Playwright + axe-core + Squid egress proxy scanning stack is defined for local execution via Docker Compose (see [System Architecture](#system-architecture) and [Running the Application](#running-the-application)).

> This deployment is intended for demonstration and learning rather than production-grade uptime or security guarantees.

### Deployment Technologies

- **Cloudflare Workers (Free)** — serverless edge hosting for the Next.js frontend
- **OpenNext (`@opennextjs/cloudflare`) & Wrangler** — Cloudflare Workers adapter, bundler, and deployment CLI
- **Render (Free)** — web service hosting for the Express.js backend API
- **MongoDB Atlas M0** — free-tier managed MongoDB database

---

## Complete Project Folder Structure

```text
accessibility-audit-platform/
├── .gitignore
├── docker-compose.yml                 # 3-service stack: egress-proxy, scanner, api
├── README.md
├── docker/
│   ├── proxy/
│   │   └── squid.conf                 # Outbound ACL rules (ports 80/443, listed domains & IPv4/IPv6 prefixes)
│   └── scanner/
│       └── Dockerfile                 # Non-root hardened Playwright + Chromium image
├── client/                            # Next.js 16 + TypeScript frontend
│   ├── .env.local.example             # Frontend env template
│   ├── .gitignore
│   ├── AGENTS.md                      # Next.js agent instructions
│   ├── components.json                # shadcn/ui configuration (Tailwind v4)
│   ├── eslint.config.mjs
│   ├── next.config.mjs                # Same-origin /api/* & /api/health rewrites
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   ├── public/                        # Default SVG assets
│   └── src/
│       ├── proxy.ts                   # Optimistic cookie-presence redirect guard (Next.js 16)
│       ├── app/
│       │   ├── favicon.ico
│       │   ├── globals.css            # Dark SaaS theme tokens, gradients, animations
│       │   ├── layout.tsx             # Root layout (Geist fonts, AuthProvider, Tooltip, Toaster)
│       │   ├── page.tsx               # Entry redirect (/dashboard or /login)
│       │   ├── (auth)/
│       │   │   ├── layout.tsx         # Split-panel authentication shell
│       │   │   ├── login/page.tsx
│       │   │   └── register/page.tsx
│       │   └── (app)/
│       │       ├── layout.tsx         # Server Component (instant = false) wrapping AppShell
│       │       ├── dashboard/page.tsx
│       │       ├── settings/page.tsx
│       │       └── scans/
│       │           ├── page.tsx              # Scan History
│       │           ├── new/page.tsx          # New Website Scan
│       │           └── [id]/
│       │               ├── page.tsx          # Individual Scan Details
│       │               ├── progress/page.tsx # Live Scan Progress (polling)
│       │               └── results/page.tsx  # Detailed Accessibility Report
│       ├── components/
│       │   ├── auth/                  # auth-guard, login-form, register-form
│       │   ├── dashboard/             # kpi-grid, severity-distribution-chart, scans-activity-chart, recent-scans-table
│       │   ├── layout/                # app-shell, app-sidebar, mobile-nav, nav-items, topbar, user-menu
│       │   ├── scans/                 # new-scan-form, scan-progress-stepper, scan-status-badge, scan-summary-cards, scans-table, findings-list, finding-card, node-snippet-block, export-report-menu
│       │   ├── shared/                # brand-logo, copy-button, empty-state, error-state, loading-skeleton, page-header
│       │   └── ui/                    # avatar, badge, button, card, dropdown-menu, input, label, select, separator, sheet, skeleton, sonner, switch, table, tooltip
│       ├── contexts/
│       │   └── auth-context.tsx       # Cookie-backed session context (GET /api/auth/me)
│       ├── hooks/
│       │   ├── use-api-health.ts
│       │   ├── use-scan-findings.ts
│       │   ├── use-scan-polling.ts
│       │   └── use-scans.ts
│       ├── lib/
│       │   ├── api/
│       │   │   ├── auth.ts
│       │   │   ├── index.ts
│       │   │   └── scans.ts
│       │   ├── analytics.ts           # Real KPI & chart derivations from Scan[]
│       │   ├── api-client.ts          # Fetch wrapper (credentials: "include", ID normalization)
│       │   ├── export.ts              # Client-side JSON & CSV report exporters
│       │   ├── preferences.ts         # Browser-local UI preferences only
│       │   ├── url-validation.ts      # Client-side pre-flight URL validator
│       │   └── utils.ts               # cn() and sanitizeNextPath()
│       └── types/
│           ├── auth.ts
│           ├── finding.ts
│           ├── index.ts
│           └── scan.ts
└── server/                            # Express 5 API + Scanner Worker
    ├── .dockerignore
    ├── Dockerfile                     # Node 22 slim API image
    ├── package.json
    ├── package-lock.json
    ├── server.js                      # Main API server entry point
    ├── scanner-worker.js              # Isolated scanner worker HTTP service
    ├── config/
    │   ├── db.js                      # Mongoose connection setup
    │   └── env.js                     # Required/optional env var validation & defaults
    ├── controllers/
    │   ├── auth.controller.js
    │   └── scan.controller.js
    ├── middleware/
    │   └── auth.middleware.js         # JWT HTTP-only cookie verification (`protect`)
    ├── models/
    │   ├── findings.model.js
    │   ├── scan.model.js
    │   └── user.model.js
    ├── routes/
    │   ├── auth.route.js
    │   └── scan.route.js
    ├── services/
    │   ├── scanProcessor.js           # Saves normalized violations & scan summary
    │   ├── scanQueue.js               # Background MongoDB queue, retries & lock recovery
    │   └── scanner/
    │       ├── README.md              # Scanner module documentation
    │       ├── axe.js                 # Runs @axe-core/playwright analysis
    │       ├── browser.js             # Launches Chromium via required proxy & intercepts requests
    │       ├── normalizer.js          # Computes severity summary & normalizes axe-core output
    │       ├── scanner.js             # End-to-end scanWebsite() orchestration
    │       └── urlValidator.js        # Scanner-side URL validation
    └── utils/
        └── validateUrl.js             # API-side URL & DNS public-unicast validation
```

---

## How the Scanning Workflow Works

1. **Request Submission**: The user enters a URL on `/scans/new`. The frontend runs a pre-flight validation check (`url-validation.ts`) and sends `POST /api/scans` with `{ url }` via same-origin rewrite.
2. **Validation & Queuing** (`scan.controller.js`):
   - Express verifies the HTTP-only `token` cookie (`protect` middleware).
   - `server/utils/validateUrl.js` checks URL syntax, enforces `http:`/`https:`, rejects embedded credentials, rejects local/internal hostnames, resolves DNS, and verifies all resolved IPs are globally routable unicast addresses.
   - A `Scan` document is created in MongoDB with `status: "pending"` and the API immediately returns `202 Accepted` with `{ id, targetUrl, status }`.
3. **Background Queue Dispatch** (`scanQueue.js`):
   - Runs inside the API process, recovering any stale `running` locks on startup (`LOCK_DURATION = 180000ms`).
   - Polls MongoDB every `2000ms`, claiming **one scan at a time** sequentially (`status: "running"`, incrementing `attempts`).
   - Sends `POST http://scanner:5100/internal/scan` with `Authorization: Bearer <SCANNER_WORKER_TOKEN>` and a `120000ms` timeout.
   - On HTTP `422` (unscannable/failed scan result), marks the scan `failed` immediately. On transient errors, retries up to `MAX_ATTEMPTS = 3` with exponential backoff (`5s`, `10s`).
4. **Isolated Browser Execution** (`scanner-worker.js`, `scanner.js`, `browser.js`):
   - Enforces bearer token authentication using `crypto.timingSafeEqual` and single-scan concurrency (`429` if busy).
   - Re-validates the URL (without DNS lookup—DNS/IP enforcement is delegated to Squid).
   - Launches headless Chromium through `SCANNER_PROXY_SERVER` (`http://egress-proxy:3128`), blocks service workers, intercepts requests via `context.route`, navigates with `waitUntil: "domcontentloaded"` (`30000ms` timeout), and re-validates the final post-redirect URL.
5. **axe-core Analysis & Normalization** (`axe.js`, `normalizer.js`):
   - Runs `new AxeBuilder({ page }).analyze()` and builds a summary containing `totalViolations`, `affectedNodes`, `critical`, `serious`, `moderate`, `minor`, `unknown`, and `incompleteCount`.
6. **Persistence & Findings Storage** (`scanProcessor.js`):
   - Replaces previous `Finding` records for the scan with the new `violations` (each storing `ruleId`, `impact`, `description`, `help`, `helpUrl`, and `nodes[]` with `target`, `html`, and `failureSummary`).
   - Updates the `Scan` document with `pageTitle`, `summary`, `status: "completed"`, `scannedAt`, `errorMessage: null`, and clears queue locks.
7. **Live Polling & Reporting**:
   - The frontend polls `GET /api/scans/:id` (default `2500ms`, configurable in `/settings`) while `status` is `pending` or `running`, displaying real queue attempts and retry countdowns.
   - Once `completed`, the app opens `/scans/[id]/results`, fetches `GET /api/scans/:id/findings`, and renders searchable, filterable violation reports with copyable HTML snippets and JSON/CSV export.

---

## Installation and Setup (Windows PowerShell)

### Prerequisites
- **Git**
- **Node.js** (LTS / v22+ recommended) and **npm**
- **Docker Desktop for Windows** (with Compose v2)
- A reachable **MongoDB** instance (e.g. MongoDB Atlas or a locally accessible URI reachable from inside the Docker API container)

### Step 1: Clone the repository

```powershell
git clone <repository-url>
cd accessibility-audit-platform
```

### Step 2: Create environment files

> Note: `server/.env` and `server/scanner.env` are gitignored and do **not** have committed `.example` templates in this repository. Create them manually using the exact variable names listed in [Environment Variables](#environment-variables).

1. Create `server\.env` with your MongoDB URI, a strong JWT secret, and a shared random scanner worker token (plus any optional overrides).
2. Create `server\scanner.env` containing the **exact same** `SCANNER_WORKER_TOKEN`.
3. Copy the frontend environment template:

```powershell
Copy-Item client\.env.local.example client\.env.local
```

### Step 3: Install frontend dependencies

```powershell
npm --prefix client install
```

*(Optional, if running the Express API outside Docker for development: `npm --prefix server install`.)*

---

## Environment Variables

Only variable names and code-verified defaults are documented below. Never commit `.env`, `.env.local`, or `scanner.env`.

### Backend API (`server/.env`)

Defined and validated in `server/config/env.js`:

| Variable | Required | Default / Docker Override | Purpose |
| --- | --- | --- | --- |
| `MONGO_URI` | Yes | — | MongoDB connection string used by Mongoose |
| `JWT_SECRET` | Yes | — | Secret key for signing and verifying JWT session cookies |
| `SCANNER_WORKER_URL` | Yes | Overridden to `http://scanner:5100` in Docker | Base URL of the internal scanner worker |
| `SCANNER_WORKER_TOKEN` | Yes | — | Shared bearer token used to authenticate API → scanner worker calls |
| `PORT` | No | `5000` (set to `5000` in Docker) | Port the Express API listens on |
| `CLIENT_URL` | No | `http://localhost:3000` | Allowed CORS origin (`credentials: true`) |
| `NODE_ENV` | No | `development` (`production` in Docker) | Runtime environment mode |
| `COOKIE_SECURE` | No | `NODE_ENV === 'production'` (`"false"` in Docker) | Controls the `Secure` attribute on the `token` cookie (`"true"` / `"false"`) |

### Scanner Worker (`server/scanner.env`)

Read by `server/scanner-worker.js` and `server/services/scanner/browser.js`:

| Variable | Required | Default / Docker Override | Purpose |
| --- | --- | --- | --- |
| `SCANNER_WORKER_TOKEN` | Yes | — | Must match the API's `SCANNER_WORKER_TOKEN` |
| `PORT` | No | `5100` (set to `5100` in Docker) | Port the scanner worker listens on |
| `NODE_ENV` | No | `production` in Docker | When `production`, requires proxy configuration |
| `SCANNER_REQUIRE_PROXY` | No | `"true"` in Docker | Throws if no proxy server is configured |
| `SCANNER_PROXY_SERVER` | No | `http://egress-proxy:3128` in Docker | Outbound HTTP proxy URL passed to Chromium |

### Frontend (`client/.env.local`)

Template in `client/.env.local.example` and consumed in `client/next.config.mjs` / `client/src/lib/api-client.ts`:

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `API_INTERNAL_URL` | Recommended | `http://127.0.0.1:5000` | Server-side target for Next.js `/api/*` and `/api/health` rewrites (use `http://api:5000` if running frontend inside Docker on `accessibility-app-net`) |
| `NEXT_PUBLIC_API_URL` | No | Empty (same-origin) | Optional direct browser API base URL; leave empty to use same-origin rewrites |

> **Security:** Never place `MONGO_URI`, `JWT_SECRET`, or `SCANNER_WORKER_TOKEN` in `client/.env.local`.

---

## Running the Application

### 1. Start Backend, Scanner & Proxy (Docker Compose)

From the repository root in PowerShell:

```powershell
docker compose up --build -d
```

Check container status and logs:

```powershell
docker compose ps
docker compose logs -f api
```

Verify the API is healthy:

```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:5000/health"
```

Stop services when finished:

```powershell
docker compose down
```

### 2. Start Frontend (Development)

In a separate PowerShell terminal from the repository root:

```powershell
npm --prefix client run dev
```

Open **http://localhost:3000**.

### 3. Frontend Verification & Production Commands

```powershell
# TypeScript check
.\client\node_modules\.bin\tsc.cmd -p client/tsconfig.json --noEmit

# ESLint
npm --prefix client run lint

# Production build & start
npm --prefix client run build
npm --prefix client run start
```

---

## API Documentation

- **Base URL (direct)**: `http://127.0.0.1:5000`
- **Base URL (via Next.js rewrite)**: `http://localhost:3000`

Protected routes require the HTTP-only `token` cookie set by `POST /api/auth/login`. Browser requests send `credentials: "include"`.

### Health Check

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/` | No | Returns plain-text status (`Accessibility Audit Platform API is running!`) |
| `GET` | `/health` | No | Returns JSON `{ status, service, timestamp }` (proxied at `/api/health` in Next.js) |

### Authentication (`/api/auth`)

| Method | Endpoint | Auth | Request Body | Response / Status |
| --- | --- | --- | --- | --- |
| `POST` | `/api/auth/register` | No | `{ name, email, password }` | `201`: `{ message, user: { id, name, email } }` (does **not** set auth cookie); `400` validation, `409` duplicate email |
| `POST` | `/api/auth/login` | No | `{ email, password }` | `200`: sets HTTP-only `token` cookie (1d expiry) and returns `{ message, user: { id, name, email } }`; `400` / `401` on failure |
| `GET` | `/api/auth/me` | Cookie (`protect`) | — | `200`: `{ user: { id, name, email } }`; `401` if unauthenticated or invalid/expired token |
| `POST` | `/api/auth/logout` | Cookie (`protect`) | — | `200`: clears `token` cookie and returns `{ message }`; `401` if unauthenticated |

**Validation constraints (`auth.controller.js`)**: `name` ≤ 100 chars, valid email format (lowercased), `password` ≥ 8 chars and ≤ 72 UTF-8 bytes.

### Scans & Findings (`/api/scans`)

| Method | Endpoint | Auth | Request Body | Response / Status |
| --- | --- | --- | --- | --- |
| `POST` | `/api/scans` | Cookie (`protect`) | `{ url }` | `202`: `{ message, scan: { id, targetUrl, status: "pending" } }`; `400` on missing/invalid/restricted URL |
| `GET` | `/api/scans` | Cookie (`protect`) | — | `200`: `{ message, count, scans: ScanDoc[] }` for the authenticated user, sorted newest first (`_id`) |
| `GET` | `/api/scans/:id` | Cookie (`protect`) | — | `200`: `{ message, scan: ScanDoc }`; `404` if not found or owned by another user |
| `GET` | `/api/scans/:id/findings` | Cookie (`protect`) | — | `200`: `{ message, count, findings: FindingDoc[] }` (`ruleId`, `impact`, `description`, `help`, `helpUrl`, `nodes[]`); `404` if scan not found/unauthorized |

> **Note:** `POST /api/scans` returns `scan.id`, whereas `GET` endpoints return raw Mongoose documents with `_id`. The frontend API client normalizes both into `id`.

### Internal Scanner Worker (Not Exposed to Host or Browser)

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/health` | No | Scanner container health check (internal port `5100`) |
| `POST` | `/internal/scan` | `Bearer SCANNER_WORKER_TOKEN` | Executes Playwright + axe-core scan for `{ url }` (`200` completed, `422` failed scan, `429` busy, `401` unauthorized) |

---

## Security Features

- **API-Level URL Validation (`server/utils/validateUrl.js`)**:
  - Allows only `http:` and `https:` protocols.
  - Rejects URLs containing embedded usernames or passwords.
  - Blocks `localhost`, `*.localhost`, `*.local`, and `*.internal`.
  - Resolves DNS records (`dns.lookup(..., { all: true })`) and ensures every IP is either globally routable (`unicast` via `ipaddr.js`, explicitly excluding `168.63.129.16`) or within the well-known NAT64 prefix `64:ff9b::/96` with a non-blocked `unicast` embedded IPv4 address (also rejecting `64:ff9b::a83f:8110`).
- **Browser-Level Request Interception (`server/services/scanner/browser.js`)**:
  - Blocks service workers inside Playwright contexts.
  - Intercepts requests via `context.route("**/*", ...)` and aborts unsafe destinations.
  - Re-validates the final URL after redirects before running axe-core.
- **Squid Egress Proxy (`docker/proxy/squid.conf`)**:
  - Restricts outbound ports to `80` and `443` (`Safe_ports`), with `CONNECT` allowed on port `443` only (`SSL_ports`).
  - Allows requests only from the scanner container IP (`172.30.0.3/32`), then applies `http_access deny all`.
  - Blocks explicitly listed destination domains (`blocked_domains`): `localhost`, `.local`, and `.internal`. *(Note: `.localhost` is rejected by application-level URL validators, not explicitly listed in `squid.conf`.)*
  - Blocks **16 explicitly listed IPv4 prefixes** (`blocked_dst`): `168.63.129.16/32`, `0.0.0.0/8`, `10.0.0.0/8`, `100.64.0.0/10`, `127.0.0.0/8`, `169.254.0.0/16`, `172.16.0.0/12`, `192.0.0.0/24`, `192.0.2.0/24`, `192.88.99.0/24`, `192.168.0.0/16`, `198.18.0.0/15`, `198.51.100.0/24`, `203.0.113.0/24`, `224.0.0.0/4`, and `240.0.0.0/4`.
  - Blocks **9 explicitly listed IPv6 prefixes** (`blocked_ipv6`): `::/128`, `::1/128`, `64:ff9b:1::/48`, `100::/64`, `2001:db8::/32`, `2002::/16`, `fc00::/7`, `fe80::/10`, and `ff00::/8`. *(Other special-use IPv6 prefixes—such as Teredo `2001::/32` or deprecated site-local `fec0::/10`—are not explicitly listed in `squid.conf`.)*
  - Blocks **16 restricted IPv4 prefixes embedded in well-known NAT64 `64:ff9b::/96`** (`blocked_nat64`): `64:ff9b::a83f:8110/128`, `64:ff9b::/104`, `64:ff9b::a00:0/104`, `64:ff9b::6440:0/106`, `64:ff9b::7f00:0/104`, `64:ff9b::a9fe:0/112`, `64:ff9b::ac10:0/108`, `64:ff9b::c000:0/120`, `64:ff9b::c000:200/120`, `64:ff9b::c058:6300/120`, `64:ff9b::c0a8:0/112`, `64:ff9b::c612:0/111`, `64:ff9b::c633:6400/120`, `64:ff9b::cb00:7100/120`, `64:ff9b::e000:0/100`, and `64:ff9b::f000:0/100`. This matches `blocked_dst` 1-to-1 while allowing DNS64-synthesized addresses for public unicast IPv4 destinations. *(Local-use NAT64 `64:ff9b:1::/48` remains blocked.)*
  - Disables proxy caching (`cache deny all`).
- **Hardened Scanner Container (`docker-compose.yml`, `docker/scanner/Dockerfile`)**:
  - Runs as non-root `scanner` user on an `internal: true` Docker network.
  - Configured with `read_only: true`, `cap_drop: ALL`, `no-new-privileges:true`, `/tmp` tmpfs (`size=1g,mode=1777`), `shm_size: 1gb`, and resource limits (`cpus: 2`, `mem_limit: 2g`, `pids_limit: 256`).
  - Worker JSON payloads are limited to `10kb`, and requests are authenticated with `crypto.timingSafeEqual` against `SCANNER_WORKER_TOKEN`.
- **HTTP-Only Cookie Authentication**:
  - JWTs are issued solely in HTTP-only cookies (`SameSite=Lax`, configurable `COOKIE_SECURE`).
  - All frontend requests use `credentials: "include"`; JWTs are never persisted in `localStorage` or `sessionStorage`.
  - Next.js `src/proxy.ts` provides an optimistic cookie-presence redirect only—the Express backend remains the sole authority for authentication and ownership checks.
- **Client-Side Safety**:
  - External `helpUrl` links validate `http:`/`https:` schemes and open with `rel="noopener noreferrer"`.
  - CSV exports neutralize leading formula characters (`=`, `+`, `-`, `@`, tab, CR).
  - In-app redirect parameters (`?next=`) are sanitized to relative paths only.

---

## Current Limitations

- **Single-Scan Concurrency**: Both `scanQueue.js` and `scanner-worker.js` process **1 scan at a time** sequentially.
- **Only Violations Persisted**: `normalizer.js` collects `passes`, `inapplicable`, and `incomplete` arrays from axe-core, but `scanProcessor.js` only stores `violations` in the `Finding` collection (only numeric `summary.incompleteCount` is saved on `Scan`).
- **No Account Mutation Endpoints**: No backend routes exist for editing profile details, changing passwords, or deleting accounts.
- **No Scan Deletion or Cancellation**: There is no `DELETE /api/scans/:id` or cancel endpoint.
- **Client-Side Dashboard Aggregation & Table Pagination**: `GET /api/scans` returns all scans for the authenticated user without server-side pagination, filtering, or stats endpoints.
- **Polling Instead of Real-Time Push**: Live progress uses HTTP polling (`GET /api/scans/:id`) rather than WebSockets or SSE.
- **Stateless JWT Logout**: `POST /api/auth/logout` clears the browser cookie, but there is no server-side token revocation/denylist if a previously issued token is replayed before its 1-day expiry.
- **Malformed Scan ID Error Code**: Invalid MongoDB ObjectIds passed to `GET /api/scans/:id` or `GET /api/scans/:id/findings` currently trigger a `500` error instead of `400`/`404`.
- **No Frontend Service in Docker Compose**: The Next.js client runs separately on the host during development; `docker-compose.yml` only defines `egress-proxy`, `scanner`, and `api`.
- **No Automated Test Suite Configured**: `server/package.json` has a placeholder `test` script, and `client/package.json` has no unit/E2E test script configured.
- **No Committed `.env.example` for Server**: `server/.env` and `server/scanner.env` must be created manually.

---

## Future Improvements

- Add backend endpoints for profile editing, password change, account deletion, and scan deletion.
- Add server-side token revocation (or token versioning) on logout.
- Return `400`/`404` on invalid MongoDB ObjectIds (`CastError`) in scan controllers.
- Persist `incomplete` and `passes` rule summaries if detailed review workflows are needed.
- Replace in-process polling queue with a dedicated distributed job queue (e.g., BullMQ + Redis) for horizontal scanner scaling.
- Stream scan status updates via Server-Sent Events (SSE) or WebSockets.
- Add server-side pagination, filtering, and aggregation endpoints for large scan histories.
- Add a Dockerfile for `client/` and optional full-stack Docker Compose profile.
- Add automated unit, API integration, and Playwright E2E test suites in CI.
- Add committed `server/.env.example` and `server/scanner.env.example` templates.
- Add screenshots/demo GIFs and a root `LICENSE` file.

---

## Contributing

1. Fork or branch from `main` (e.g., `git checkout -b feat/your-feature`).
2. Keep frontend changes inside `client/` and backend/scanner changes inside `server/` or `docker/` as appropriate.
3. Never commit `.env`, `.env.local`, `scanner.env`, secrets, or production data.
4. For frontend changes, verify before opening a pull request:
   ```powershell
   .\client\node_modules\.bin\tsc.cmd -p client/tsconfig.json --noEmit
   npm --prefix client run lint
   npm --prefix client run build
   ```
5. Open a pull request with a clear description of the change and how it was tested.

---

## License

No root `LICENSE` file is currently present in this repository.

- `server/package.json` specifies `"license": "ISC"` (npm default).
- `client/package.json` marks the package `"private": true` with no `license` field.

If you intend to distribute or accept external contributions, add a root `LICENSE` file clarifying the chosen license terms.
