# Product Requirements

**Status:** Current MVP baseline grounded in repository implementation  
**Audience:** Product and engineering  
**Last updated:** 2026-12-08

## Problem

People need a fast, readable way to check whether an email address appears in known public data breaches, see when those breaches occurred, and understand which exposed data classes affect their risk level without interpreting raw provider payloads.

## Users

| User                           | Need                                                                                                         |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| Individual checking an address | Submit an email and get an immediate, clear risk assessment, breach dates, and affected data classes.        |
| Contributor                    | Run the unified SvelteKit app locally, read in-app docs at `/docs`, and maintain typed API/UI contracts.     |
| Operator                       | Deploy the container on port `3000`, monitor `/health`, and manage upstream provider reliability and quotas. |

## Functional Requirements

| ID     | Requirement                                      | Acceptance Criteria                                                                                                                | Status    |
| ------ | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- | --------- |
| FR-001 | Submit an email address from the web UI.         | Entering a valid email in `EmailCheckForm.svelte` invokes `checkExposure` and shows loading/result/error feedback.                 | Confirmed |
| FR-002 | Normalize and validate input server-side.        | `POST /exposure/check` accepts JSON or form-encoded payloads, trims and lowercases `email`, and returns HTTP `400` if invalid.     | Confirmed |
| FR-003 | Enrich breaches with dates and data classes.     | Server merges XposedOrNot user breach results with cached `/v1/breaches` metadata and sorts newest-first.                          | Confirmed |
| FR-004 | Compute an explainable score and severity level. | Score equals `min(100, breaches.length * 20)` with levels `Low`, `Medium`, `High`, and `Critical`, paired with an advisory banner. | Confirmed |
| FR-005 | Serve repository documentation inside the app.   | `/docs` renders repository Markdown files with search, navigation, and responsive tables.                                          | Confirmed |
| FR-006 | Expose a container health endpoint.              | `GET /health` returns HTTP `200` with `{"status":"UP"}`.                                                                           | Confirmed |
| FR-007 | Explicitly surface upstream provider outages.    | Non-404 XposedOrNot failures return a controlled non-2xx error (`502`) instead of falling back to an empty `score: 0` report.      | Proposed  |
| FR-008 | Protect upstream quotas under public traffic.    | Add short-lived hashed email caching and application-level rate limiting.                                                          | Proposed  |

## Non-Functional Requirements

| ID      | Requirement                          | Acceptance Criteria                                                                                                                       | Status    |
| ------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| NFR-001 | Keep provider calls server-side.     | Browser code only calls `/exposure/check`, never `api.xposedornot.com` directly.                                                          | Confirmed |
| NFR-002 | Adapt to user theme and screen size. | UI switches light/dark via `prefers-color-scheme` and adapts cleanly across desktop, tablet, and mobile viewports.                        | Confirmed |
| NFR-003 | Do not overstate privacy guarantees. | Queries are not persisted by ExposureWatch; upstream handling and server logs remain explicitly documented as operational considerations. | Confirmed |
| NFR-004 | Add automated test coverage.         | Unit/integration tests cover normalization, sorting, scoring, and component states without live network calls.                            | Proposed  |

## Out Of Scope

- User accounts, saved scan history, or email breach alerts
- Maintaining a proprietary breach dataset
- Authenticated enterprise multi-tenant dashboards

## Open Questions

1. Should non-404 upstream errors from XposedOrNot fail closed with HTTP `502` rather than returning an empty breach list?
2. What short-lived cache TTL and rate limit per IP/email should be applied before scaling public traffic?
3. What attribution notice is required by XposedOrNot terms of use?
