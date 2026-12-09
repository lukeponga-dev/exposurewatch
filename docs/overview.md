# ExposureWatch Overview

**Status:** Active full-stack SvelteKit application  
**Audience:** Contributors, product stakeholders, and operators  
**Last updated:** 2026-12-09

## Purpose

ExposureWatch provides threat exposure scanning powered by the **XposedOrNot API** across three core views and an integrated documentation portal:

1. **Single Email Scanner** (`/`) — Instant email breach lookup with loading/error states, risk metrics scorecard, paste leak matches, password-strength and yearwise analytics, and detailed breach breakdown cards.
2. **Domain Look Up** (`/domain`) — Corporate domain auditing using `GET /v1/breaches?domain={domain}`.
3. **API Status** (`/status`) — Reachability and latency checks for the internal `/health` endpoint and upstream XposedOrNot API.
4. **Documentation** (`/docs`) — Searchable in-app viewer built from the repository Markdown files.

## System At A Glance

- **Runtime:** Full-stack SvelteKit 5 + TypeScript built with `@sveltejs/adapter-node` on Node.js 22 (port `3000`), with optional `@sveltejs/adapter-vercel` target.
- **Server API Routes:**
  - `POST /exposure/check` (`src/routes/exposure/check/+server.ts`) — validates JSON payloads (`action: "email"` or `action: "domain"`), queries XposedOrNot with 1,050 ms server-side throttling and in-memory caching (15-minute lookup TTL, 1-hour metadata TTL), and returns normalized reports.
  - `GET /health` (`src/routes/health/+server.ts`) — lightweight health probe returning `{"status":"UP"}`.
- **Upstream Provider:** XposedOrNot public REST API (`https://api.xposedornot.com/v1/`).

## Documentation Map

| Document               | Scope                                                       | Source                                             |
| ---------------------- | ----------------------------------------------------------- | -------------------------------------------------- |
| Getting Started        | Features, local setup, and build commands                   | [`README.md`](../README.md)                        |
| Product Requirements   | Users, functional/non-functional requirements, scope        | [product-requirements.md](product-requirements.md) |
| Architecture           | System context, request flow, component inventory, risks    | [architecture.md](architecture.md)                 |
| API Contract           | Canonical `POST /exposure/check` and `GET /health` schemas  | [api.md](api.md)                                   |
| Frontend SDK & Flows   | Browser client helpers, shared types, and sequence diagrams | [`API-Reference.MD`](../API-Reference.MD)          |
| Operations             | Scripts, env vars, Vercel/Docker/Render deployment, runbook | [operations.md](operations.md)                     |
| Roadmap & Backlog      | Prioritized milestones and open hardening work              | [roadmap.md](roadmap.md)                           |
| Architecture Decisions | Recorded design decisions (ADRs)                            | [decisions/README.md](decisions/README.md)         |
