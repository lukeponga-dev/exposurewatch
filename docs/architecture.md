# Architecture

**Status:** Current-state architecture verified against source  
**Last updated:** 2026-12-09

## Context

ExposureWatch runs as a unified full-stack SvelteKit 5 application compiled with `@sveltejs/adapter-node` (or `@sveltejs/adapter-vercel` on Vercel). The browser UI provides three core pages—**Email Scanner** (`/`), **Domain Lookup** (`/domain`), and **API Status** (`/status`)—alongside an in-app Markdown documentation portal (`/docs`). All lookups and upstream status telemetry run strictly server-side through SvelteKit API routes (`/exposure/check`, `/api/status`, and `/health`).

```mermaid
flowchart TD
    User[User browser]
    App[SvelteKit Node Server<br/>Layout Shell + Routes + API]
    Cache[(TtlCache Stores<br/>15m Lookup · 1h Metadata)]
    Provider[XposedOrNot API<br/>api.xposedornot.com]

    User -->|HTTPS / UI & JSON/REST| App
    App -->|Read / refresh TTL entries| Cache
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
    participant L as xposedOrNot.ts + scoring.ts + TtlCache
    participant X as XposedOrNot API

    U->>UI: Enter email & submit
    UI->>C: checkExposure(email)
    C->>S: POST /exposure/check { email, action: "email" }
    S->>L: checkEmailWithCache(email)
    L->>L: Check 15m email cache & 1h metadata cache
    L->>X: GET /v1/check-email, /v1/paste-account, /v1/breach-analytics, /v1/breaches
    L->>L: Merge metadata, sort newest-first, score
    L-->>S: ExposureResult
    S-->>C: 200 ExposureResult JSON
    C-->>UI: Render ScoreCard & BreachReport
```

## Directory Layout & Components

| Module                                              | Responsibility                                                                                       | Source                                                                                                    |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `src/app.css` & `src/routes/+layout.svelte`         | Global light/dark CSS tokens, layout primitives, shared `SiteHeader`, and shared `SiteFooter`.       | [src/routes/+layout.svelte](../src/routes/+layout.svelte)                                                 |
| `src/lib/components/layout/`                        | Responsive header (`SiteHeader.svelte`) and footer (`SiteFooter.svelte`) rendered once in layout.    | [src/lib/components/layout/SiteHeader.svelte](../src/lib/components/layout/SiteHeader.svelte)             |
| `src/lib/components/ui/StatusNotice.svelte`         | Shared loading spinner and alert notice component across scanner routes.                             | [src/lib/components/ui/StatusNotice.svelte](../src/lib/components/ui/StatusNotice.svelte)                 |
| `src/lib/components/scanner/EmailCheckForm.svelte`  | Email input form with quick-test samples.                                                            | [src/lib/components/scanner/EmailCheckForm.svelte](../src/lib/components/scanner/EmailCheckForm.svelte)   |
| `src/lib/components/scanner/DomainCheckForm.svelte` | Domain input form with quick sample domains.                                                         | [src/lib/components/scanner/DomainCheckForm.svelte](../src/lib/components/scanner/DomainCheckForm.svelte) |
| `src/lib/components/scanner/ScoreCard.svelte`       | Numeric exposure index (`0–100`), progress meter, and severity badge (`Low`–`Critical`).             | [src/lib/components/scanner/ScoreCard.svelte](../src/lib/components/scanner/ScoreCard.svelte)             |
| `src/lib/components/scanner/BreachReport.svelte`    | Tabbed breach breakdown, paste leaks, password strength stats, and yearwise timeline.                | [src/lib/components/scanner/BreachReport.svelte](../src/lib/components/scanner/BreachReport.svelte)       |
| `src/lib/utils/format.ts`                           | Date formatting and sensitive credential classification helpers.                                     | [src/lib/utils/format.ts](../src/lib/utils/format.ts)                                                     |
| `src/lib/api/exposure.ts`                           | Typed browser client (`checkExposure`, `checkDomain`, `checkSystemStatus`).                          | [src/lib/api/exposure.ts](../src/lib/api/exposure.ts)                                                     |
| `src/lib/server/cache.ts`                           | Generic `TtlCache<T>` in-memory TTL store.                                                           | [src/lib/server/cache.ts](../src/lib/server/cache.ts)                                                     |
| `src/lib/server/scoring.ts`                         | Pure input normalizers (`normalizeEmail`, `normalizeDomain`), breach sorting, and score calculation. | [src/lib/server/scoring.ts](../src/lib/server/scoring.ts)                                                 |
| `src/lib/server/xposedOrNot.ts`                     | Strictly typed XposedOrNot v1 REST client, 1,050 ms request throttle, and upstream health probe.     | [src/lib/server/xposedOrNot.ts](../src/lib/server/xposedOrNot.ts)                                         |
| `src/routes/exposure/check/+server.ts`              | Thin HTTP endpoint dispatching `email` and `domain` lookups.                                         | [src/routes/exposure/check/+server.ts](../src/routes/exposure/check/+server.ts)                           |
| `src/routes/api/status/+server.ts`                  | Server-side upstream & `/health` status probe (`GET /api/status`).                                   | [src/routes/api/status/+server.ts](../src/routes/api/status/+server.ts)                                   |
| `src/routes/health/+server.ts`                      | Lightweight liveness probe (`GET /health`).                                                          | [src/routes/health/+server.ts](../src/routes/health/+server.ts)                                           |
| `src/lib/docs/markdown.ts` & `src/routes/docs/`     | Compiles repository Markdown via `marked`, builds heading TOCs, and renders `/docs`.                 | [src/lib/docs/markdown.ts](../src/lib/docs/markdown.ts)                                                   |
| `src/routes/+error.svelte`                          | Error boundary inheriting `SiteHeader` and `SiteFooter` from `+layout.svelte`.                       | [src/routes/+error.svelte](../src/routes/+error.svelte)                                                   |

## Deployment & Build Pipeline

- **Production build:** `npm run build` compiles client assets and the Node HTTP server into `build/` via `@sveltejs/adapter-node` (or `.vercel/output` via `@sveltejs/adapter-vercel` when `VERCEL` is set).
- **Container runtime:** [`Dockerfile`](../Dockerfile) builds on `node:22-slim`, prunes dev dependencies, and starts `node build` on port `3000`.
- **Render deployment:** [`render.yaml`](../render.yaml) configures a Docker web service named `exposurewatch` with `healthCheckPath: /health`.
- **Vite dev compatibility:** [`vite.config.ts`](../vite.config.ts) includes a `patch-window-fetch` transform plugin wrapping SvelteKit client `window.fetch` assignments in `try/catch` for restricted iframe preview environments.

## Boundaries And Risks

- **Upstream availability & quotas:** XposedOrNot is an external HTTP dependency. In `checkEmailWithCache`, non-404 upstream HTTP errors or network failures log a warning and fall back to an empty breach array rather than failing with `502`. Domain lookups (`searchDomainBreaches`) throw on non-404 errors and return HTTP `500`.
- **Caching & throttling:** `src/lib/server/xposedOrNot.ts` uses `TtlCache` to cache normalized email and domain lookups for 15 minutes, caches `/v1/breaches` enrichment metadata for 1 hour, and spaces outbound requests by at least 1,050 ms.
- **Contract governance:** Frontend types and server serialization share the title-case level contract defined in [ADR-0001](decisions/0001-exposure-level-contract.md), and the unified server architecture is recorded in [ADR-0002](decisions/0002-unified-sveltekit-proxy.md).
