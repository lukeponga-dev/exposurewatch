# Architecture

**Status:** Current-state architecture verified against source  
**Last updated:** 2026-12-08

## Context

ExposureWatch runs as a unified full-stack SvelteKit application compiled with `@sveltejs/adapter-node`. The browser UI communicates with SvelteKit server endpoints on the same origin by default (`POST /exposure/check`), while all calls to the external breach provider (`https://api.xposedornot.com`) stay strictly server-side.

```mermaid
flowchart TD
    User[User browser]
    App[SvelteKit Node Server<br/>UI + Server Routes]
    Cache[(In-memory Breach<br/>Metadata Cache · 1h TTL)]
    Provider[XposedOrNot API<br/>api.xposedornot.com]

    User -->|HTTPS / UI & JSON POST| App
    App -->|Read / refresh catalog| Cache
    App -->|GET /v1/check-email & /v1/breaches| Provider
    Provider -->|Breach details & metadata| App
    App -->|ExposureResult JSON| User
```

## Request Sequence

```mermaid
sequenceDiagram
    participant U as User
    participant UI as +page.svelte & EmailCheckForm
    participant C as checkExposure (exposure.ts)
    participant S as /exposure/check/+server.ts
    participant X as XposedOrNot API

    U->>UI: Enter email & submit
    UI->>C: checkExposure(email)
    C->>S: POST /exposure/check { email }
    S->>S: Validate & normalize email
    par Breach Metadata
        S->>S: Check 1h in-memory cache
        S->>X: GET /v1/breaches (if stale/empty)
    and Email Lookup
        S->>X: GET /v1/check-email/{email}?details=true
    end
    S->>S: Merge dates/classes, sort newest-first, score
    S-->>C: 200 ExposureResult JSON
    C-->>UI: Render ScoreCard & BreachList
```

## Components

| Component                                  | Responsibility                                                                                                            | Source                                                                                  |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `src/routes/+page.svelte`                  | Holds lookup state (`loading`, `error`, `result`) and composes hero, advisory banner, score card, and breach list.        | [src/routes/+page.svelte](../src/routes/+page.svelte)                                   |
| `src/lib/components/EmailCheckForm.svelte` | Captures and validates email input before triggering `onCheck`.                                                           | [src/lib/components/EmailCheckForm.svelte](../src/lib/components/EmailCheckForm.svelte) |
| `src/lib/components/ScoreCard.svelte`      | Displays numeric exposure index (`0–100`), progress bar, and severity badge.                                              | [src/lib/components/ScoreCard.svelte](../src/lib/components/ScoreCard.svelte)           |
| `src/lib/components/BreachList.svelte`     | Renders newest-first breach timeline with formatted dates and sensitive-data indicators (`show all` toggle past 8 items). | [src/lib/components/BreachList.svelte](../src/lib/components/BreachList.svelte)         |
| `src/lib/api/exposure.ts`                  | Browser client (`checkExposure`) resolving `PUBLIC_API_BASE_URL` and `PUBLIC_EXPOSURE_CHECK_PATH`.                        | [src/lib/api/exposure.ts](../src/lib/api/exposure.ts)                                   |
| `src/routes/exposure/check/+server.ts`     | Server route handling JSON/form payloads, XposedOrNot enrichment, 1h metadata cache, sorting, and scoring.                | [src/routes/exposure/check/+server.ts](../src/routes/exposure/check/+server.ts)         |
| `src/routes/health/+server.ts`             | Exposes `GET /health` returning `{"status":"UP"}`.                                                                        | [src/routes/health/+server.ts](../src/routes/health/+server.ts)                         |
| `src/lib/docs.ts` & `src/routes/docs/`     | Compiles repository Markdown via `marked`, builds heading TOCs, and renders searchable docs at `/docs`.                   | [src/lib/docs.ts](../src/lib/docs.ts)                                                   |
| `src/routes/+error.svelte`                 | Styled error boundary for 404 and unexpected route errors.                                                                | [src/routes/+error.svelte](../src/routes/+error.svelte)                                 |

## Deployment & Build Pipeline

- **Production build:** `npm run build` compiles client assets and the Node HTTP server into `build/` via `@sveltejs/adapter-node`.
- **Container runtime:** [`Dockerfile`](../Dockerfile) builds on `node:22-slim`, prunes dev dependencies, and starts `node build` on port `3000`.
- **Render deployment:** [`render.yaml`](../render.yaml) configures a Docker web service named `exposurewatch` with `healthCheckPath: /health`.
- **Vite dev compatibility:** [`vite.config.ts`](../vite.config.ts) includes a `patch-window-fetch` transform plugin wrapping SvelteKit client `window.fetch` assignments in `try/catch` for restricted iframe preview environments, and ignores `.svelte-kit/generated/shared` and `.svelte-kit/output` in the dev file watcher.

## Boundaries And Risks

- **Upstream availability & quotas:** XposedOrNot is an external HTTP dependency. If the upstream API errors or times out, `src/routes/exposure/check/+server.ts` logs a warning and falls back to an empty breach array rather than failing the request with `502`, meaning upstream outages can appear as `score: 0` (`Low` risk) until explicit degraded-upstream signaling is added.
- **Per-email caching & throttling:** Only the global `/v1/breaches` catalog is cached (1 hour); individual email lookups are not cached or rate-limited.
- **Contract governance:** Frontend types and server serialization share the title-case level contract defined in [ADR-0001](decisions/0001-exposure-level-contract.md), and the unified server architecture is recorded in [ADR-0002](decisions/0002-unified-sveltekit-proxy.md).
