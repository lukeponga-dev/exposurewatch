# ADR-0002: Unified SvelteKit Node Service

**Status:** Accepted  
**Date:** 2026-12-08

## Context

ExposureWatch previously split its SvelteKit frontend (Vercel) and API backend (Spring Boot on Render), requiring cross-origin CORS configuration, two separate build toolchains, and separate deployments for a lightweight lookup workflow.

## Decision

Run ExposureWatch as a unified full-stack SvelteKit 5 application using `@sveltejs/adapter-node`:

- Server endpoints (`POST /exposure/check` and `GET /health`) live in `src/routes/**/+server.ts` alongside the UI.
- A single Docker image ([`Dockerfile`](../../Dockerfile)) and Render blueprint ([`render.yaml`](../../render.yaml)) build and serve both frontend assets and API routes on port `3000`.
- `PUBLIC_API_BASE_URL` remains an optional client override if an external API host is ever needed later.

## Alternatives Considered

- **Maintain separate Spring Boot and SvelteKit deployments:** Increases deployment overhead and CORS complexity for a stateless lookup proxy.
- **Direct browser calls to XposedOrNot:** Exposes upstream integration logic to clients and prevents server-side caching (used only as a lightweight `GET /v1/breaches` reachability check on `/status`).

## Consequences

- Local development requires only `npm install && npm run dev` on port `3000`.
- Server-side 15-minute email/domain lookup caching, 1-hour breach metadata caching, 1,050 ms request throttling, and input normalization stay encapsulated on the Node server.
- Future scaling controls (per-client HTTP `429` rate limiting, cryptographic hash cache keys) can be added directly in SvelteKit server hooks or `src/lib/server/xposedOrNot.ts`.
