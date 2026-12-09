# Product Requirements

**Status:** Current baseline grounded in repository implementation  
**Audience:** Product and engineering  
**Last updated:** 2026-12-09

## Problem

Users and security teams need a clear, readable way to check whether an email address or corporate domain appears in known public data breaches, see when incidents occurred, and understand exposed data classes and password risks without interpreting raw provider payloads.

## Users

| User                           | Need                                                                                                           |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Individual checking an address | Submit an email and get a clear risk score, paste leak count, password risk analytics, and breach breakdowns.  |
| Security / IT auditor          | Audit a company domain to inspect public breach records, affected record counts, and exposed data classes.     |
| Contributor                    | Run the unified SvelteKit app locally, browse `/docs`, and maintain typed API/UI contracts.                    |
| Operator                       | Deploy the container or Vercel build, monitor `/health` and `/status`, and manage upstream quotas/reliability. |

## Functional Requirements

| ID     | Requirement                                      | Acceptance Criteria                                                                                                                         | Status    |
| ------ | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| FR-001 | Submit an email address from the web UI.         | Entering an email or selecting a quick-test sample in `EmailCheckForm.svelte` invokes `checkExposure` and renders loading/result/error UI.  | Confirmed |
| FR-002 | Audit public domain breaches from the web UI.    | Submitting a domain on `/domain` strips protocol/`www.`/paths and returns normalized domain breach incidents sorted newest-first.           | Confirmed |
| FR-003 | Validate and dispatch JSON payloads server-side. | `POST /exposure/check` parses JSON (`action: "email"` or `"domain"`), normalizes input, and returns HTTP `400` on invalid input.            | Confirmed |
| FR-004 | Enrich breaches, pastes, and analytics.          | Server merges XposedOrNot email breach details with cached `/v1/breaches` metadata, paste leaks, and breach analytics, sorted newest-first. | Confirmed |
| FR-005 | Compute an explainable score and severity level. | Score equals `min(100, breaches.length * 20 + pastes.length * 5)` with levels `Low`, `Medium`, `High`, and `Critical`.                      | Confirmed |
| FR-006 | Monitor API & service health.                    | `GET /health` returns HTTP `200` with `{"status":"UP"}`; `/status` reports `/health` latency and upstream `/v1/breaches` reachability.      | Confirmed |
| FR-007 | Serve repository documentation inside the app.   | `/docs` renders repository Markdown files with search, heading TOC, and responsive mobile navigation.                                       | Confirmed |
| FR-008 | Explicitly surface upstream email outages.       | Non-404 XposedOrNot failures on email checks return HTTP `502` instead of falling back to an empty `score: 0` report.                       | Proposed  |
| FR-009 | Harden quota protection under public traffic.    | Add per-client IP rate limiting (`429`) and cryptographic hash keys on top of existing 15-minute server caching and 1 req/sec throttling.   | Proposed  |

## Non-Functional Requirements

| ID      | Requirement                          | Acceptance Criteria                                                                                                                | Status    |
| ------- | ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- | --------- |
| NFR-001 | Keep lookup data flows server-side.  | Email and domain queries go strictly through `/exposure/check`; only `/status` runs a read-only `/v1/breaches` reachability probe. | Confirmed |
| NFR-002 | Adapt to user theme and screen size. | UI switches light/dark via `prefers-color-scheme` and adapts cleanly across desktop, tablet, and mobile viewports.                 | Confirmed |
| NFR-003 | Do not overstate privacy guarantees. | Queries are cached only in transient process memory (15m TTL) and not persisted; upstream handling remains documented.             | Confirmed |
| NFR-004 | Add automated test coverage.         | Unit/integration tests cover normalization, sorting, scoring, and component states without live network calls.                     | Proposed  |

## Out Of Scope

- User accounts, saved scan history, or email breach alert subscriptions
- Maintaining a proprietary breach dataset
- Authenticated enterprise multi-tenant dashboards

## Open Questions

1. Should non-404 upstream errors from XposedOrNot on email checks fail closed with HTTP `502` rather than returning an empty breach list?
2. What per-IP rate limits should be enforced on `POST /exposure/check` before scaling public traffic?
3. What attribution notice is required by XposedOrNot terms of use?
