# ExposureWatch Overview

**Status:** Active full-stack SvelteKit application  
**Audience:** Contributors, product stakeholders, and operators  
**Last updated:** 2026-12-08

## Purpose

ExposureWatch helps individuals quickly check whether an email address has appeared in known public data breaches and presents an explainable risk index, incident dates, and exposed data classes without exposing upstream provider details to the browser.

## System At A Glance

- **Runtime:** Full-stack SvelteKit 5 + TypeScript built with `@sveltejs/adapter-node` on Node.js 22 (port `3000`).
- **UI:** Responsive single-page lookup flow (`src/routes/+page.svelte`) and built-in documentation portal (`/docs`) with automatic light/dark theming via `prefers-color-scheme`.
- **Server API Routes:**
  - `POST /exposure/check` (`src/routes/exposure/check/+server.ts`) — validates input, queries XposedOrNot, enriches breach dates/data classes, and computes risk score & level.
  - `GET /health` (`src/routes/health/+server.ts`) — lightweight health probe returning `{"status":"UP"}`.
- **Upstream Provider:** XposedOrNot public REST API (`https://api.xposedornot.com/v1/`), called exclusively server-side.
- **Container & Hosting Config:** [`Dockerfile`](../Dockerfile) and [`render.yaml`](../render.yaml).

## Documentation Map

| Document               | Scope                                                         | Source                                             |
| ---------------------- | ------------------------------------------------------------- | -------------------------------------------------- |
| Getting Started        | Local setup, commands, project tree                           | [`README.md`](../README.md)                        |
| Product Requirements   | Goals, personas, functional & non-functional requirements     | [product-requirements.md](product-requirements.md) |
| Architecture           | System context, request flow, component boundaries            | [architecture.md](architecture.md)                 |
| API Contract           | Canonical request/response schema, scoring, error behavior    | [api.md](api.md)                                   |
| Full API Reference     | Client wrapper types and sequence diagrams                    | [`API-Reference.MD`](../API-Reference.MD)          |
| Operations             | Build, deployment, environment configuration, troubleshooting | [operations.md](operations.md)                     |
| Roadmap & Backlog      | Prioritized hardening milestones and open work                | [roadmap.md](roadmap.md)                           |
| Architecture Decisions | Recorded design decisions (ADRs)                              | [decisions/README.md](decisions/README.md)         |

## Current Scope

### Confirmed in Repository

- JSON and `application/x-www-form-urlencoded` submissions are supported by `POST /exposure/check`.
- Submitted email addresses are trimmed, lowercased, and validated to contain `@` before upstream lookup.
- Breach metadata from `https://api.xposedornot.com/v1/breaches` is cached in server memory with a 1-hour TTL (`CACHE_TTL_MS`).
- Results are sorted newest-first by `breachDate`, scored at `20` points per breach (capped at `100`), and mapped to `Low`, `Medium`, `High`, or `Critical`.
- Frontend renders loading, error, score, advisory banner, and expandable breach-list states plus a styled error route (`src/routes/+error.svelte`).

### Open Hardening Items

- No automated unit or end-to-end test suite exists in the repository yet.
- Per-email result caching and application-level rate limiting are not yet implemented.
- Explicit email log redaction and upstream quota monitoring policies are not yet documented or enforced.
