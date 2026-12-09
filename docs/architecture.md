# Architecture

**Status:** Current-state architecture verified against source  
**Last updated:** 2026-12-09

## Context

ExposureWatch runs as a unified full-stack SvelteKit application compiled with `@sveltejs/adapter-node`. The browser UI provides three core pages—**Single Email Scanner** (`/`), **Domain Look Up** (`/domain`), and **API Status** (`/status`)—alongside built-in documentation (`/docs`). Email and domain lookups communicate with SvelteKit server endpoints on the same origin by default (`POST /exposure/check`), keeping XposedOrNot (`https://api.xposedornot.com`) query logic strictly server-side through `src/lib/server/xposedOrNot.ts` (while `/status` performs a lightweight browser reachability check against `/v1/breaches` alongside `/health`).

```mermaid
flowchart TD
    User[User browser]
    App[SvelteKit Node Server<br/>UI + Server Routes]
    Cache[(In-memory Caches<br/>15m Lookup · 1h Metadata)]
    Provider[XposedOrNot API<br/>api.xposedornot.com]

    User -->|HTTPS / UI & JSON POST| App
    App -->|Read / refresh caches| Cache
    App -->|Rate-limited GET /v1/* requests| Provider
    Provider -->|Breaches, pastes & analytics| App
    App -->|Normalized JSON report| User
```

## Request Sequence

```mermaid
sequenceDiagram
    participant U as User
    participant UI as +page.svelte & EmailCheckForm
    participant C as checkExposure (exposure.ts)
    participant S as /exposure/check/+server.ts
    participant L as xposedOrNot.ts (15m/1h cache + 1s throttle)
    participant X as XposedOrNot API

    U->>UI: Enter email & submit
    UI->>C: checkExposure(email)
    C->>S: POST /exposure/check { email, action: "email" }
    S->>L: checkEmailWithCache(email)
    L->>L: Check 15m email cache & 1h metadata cache
    L->>X: GET /v1/check-email, /v1/paste-account, /v1/breach-analytics, /v1/breaches
    L->>L: Merge metadata, sort newest-first, compute score
    L-->>S: EmailExposureResult
    S-->>C: 200 ExposureResult JSON
    C-->>UI: Render ScoreCard & DetailedExposureReport
```

## Components

| Component                                          | Responsibility                                                                                                                         | Source                                                                                                  |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `src/lib/components/SiteHeader.svelte`             | Shared responsive navigation header across Email Scanner, Domain Lookup, API Status, Documentation, and error boundaries.              | [src/lib/components/SiteHeader.svelte](../src/lib/components/SiteHeader.svelte)                         |
| `src/routes/+page.svelte`                          | Page 1 (Single Email Scanner): manages email scan state and composes `EmailCheckForm`, `ScoreCard`, and `DetailedExposureReport`.      | [src/routes/+page.svelte](../src/routes/+page.svelte)                                                   |
| `src/routes/domain/+page.svelte`                   | Page 2 (Domain Look Up): runs corporate domain audits (`POST /exposure/check` with `action: "domain"`) via `DetailedExposureReport`.   | [src/routes/domain/+page.svelte](../src/routes/domain/+page.svelte)                                     |
| `src/routes/status/+page.svelte`                   | Page 3 (API Status): monitors internal `/health` latency and upstream XposedOrNot endpoint availability.                               | [src/routes/status/+page.svelte](../src/routes/status/+page.svelte)                                     |
| `src/lib/components/EmailCheckForm.svelte`         | Captures and validates email input (with quick sample chips) before triggering `onCheck`.                                              | [src/lib/components/EmailCheckForm.svelte](../src/lib/components/EmailCheckForm.svelte)                 |
| `src/lib/components/ScoreCard.svelte`              | Displays numeric exposure index (`0–100`), progress meter, and severity badge (`Low`, `Medium`, `High`, `Critical`).                   | [src/lib/components/ScoreCard.svelte](../src/lib/components/ScoreCard.svelte)                           |
| `src/lib/components/DetailedExposureReport.svelte` | Tabbed breakdown of breaches (descriptions, record counts, industry, password risk, exposed pills), paste leaks, and breach analytics. | [src/lib/components/DetailedExposureReport.svelte](../src/lib/components/DetailedExposureReport.svelte) |
| `src/lib/api/exposure.ts`                          | Browser client (`checkExposure`, `checkDomain`) resolving `PUBLIC_API_BASE_URL` and `PUBLIC_EXPOSURE_CHECK_PATH`.                      | [src/lib/api/exposure.ts](../src/lib/api/exposure.ts)                                                   |
| `src/lib/server/xposedOrNot.ts`                    | Server XposedOrNot v2.0 client with 1,050 ms request throttling, 15m email/domain caches, and 1h global breach metadata cache.         | [src/lib/server/xposedOrNot.ts](../src/lib/server/xposedOrNot.ts)                                       |
| `src/routes/exposure/check/+server.ts`             | Server route dispatching `email` and `domain` JSON actions, normalizing payloads, and sorting incidents newest-first.                  | [src/routes/exposure/check/+server.ts](../src/routes/exposure/check/+server.ts)                         |
| `src/routes/health/+server.ts`                     | Exposes `GET /health` returning `{"status":"UP"}`.                                                                                     | [src/routes/health/+server.ts](../src/routes/health/+server.ts)                                         |
| `src/lib/docs.ts` & `src/routes/docs/`             | Compiles repository Markdown via `marked`, builds heading TOCs, and renders searchable docs at `/docs`.                                | [src/lib/docs.ts](../src/lib/docs.ts)                                                                   |
| `src/routes/+error.svelte`                         | Styled error boundary for 404 and unexpected route errors.                                                                             | [src/routes/+error.svelte](../src/routes/+error.svelte)                                                 |

## Deployment & Build Pipeline

- **Production build:** `npm run build` compiles client assets and the Node HTTP server into `build/` via `@sveltejs/adapter-node` (or `.vercel/output` via `@sveltejs/adapter-vercel` when `VERCEL` is set).
- **Container runtime:** [`Dockerfile`](../Dockerfile) builds on `node:22-slim`, prunes dev dependencies, and starts `node build` on port `3000`.
- **Render deployment:** [`render.yaml`](../render.yaml) configures a Docker web service named `exposurewatch` with `healthCheckPath: /health`.
- **Vite dev compatibility:** [`vite.config.ts`](../vite.config.ts) includes a `patch-window-fetch` transform plugin wrapping SvelteKit client `window.fetch` assignments in `try/catch` for restricted iframe preview environments, and ignores `.svelte-kit/generated/shared` and `.svelte-kit/output` in the dev file watcher.

## Boundaries And Risks

- **Upstream availability & quotas:** XposedOrNot is an external HTTP dependency. In `checkEmailWithCache`, non-404 upstream HTTP errors or network failures log a warning and fall back to an empty breach array rather than failing with `502`. Domain lookups (`searchDomainBreaches`) throw on non-404 errors and return HTTP `500`.
- **Caching & throttling:** `src/lib/server/xposedOrNot.ts` caches normalized email and domain lookups for 15 minutes (`CACHE_TTL_MS`), caches the `/v1/breaches` enrichment catalog for 1 hour (`METADATA_TTL_MS`), and enforces a minimum 1,050 ms spacing between outbound XposedOrNot requests.
- **Contract governance:** Frontend types and server serialization share the title-case level contract defined in [ADR-0001](decisions/0001-exposure-level-contract.md), and the unified server architecture is recorded in [ADR-0002](decisions/0002-unified-sveltekit-proxy.md).
