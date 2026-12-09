# Roadmap And Backlog

**Status:** Prioritized sequencing based on the current full-stack SvelteKit codebase  
**Last updated:** 2026-12-08

## Milestones

| Milestone                             | Outcome                                                                                                           | Exit Criteria                                                                                                | Status   |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | -------- |
| M0: Unified SvelteKit + Docs Baseline | Single Node app, enriched `breachDate` timeline, adaptive light/dark UI, responsive layouts, and reconciled docs. | App builds (`npm run build`), `/health` and `/docs` serve cleanly, docs match code.                          | Complete |
| M1: Upstream Resilience & Testing     | Upstream outages surface accurately and core logic is regression-tested.                                          | Explicit `502` handling for non-404 provider errors; automated unit tests for scoring, sorting, and parsing. | Proposed |
| M2: Quota & Abuse Protection          | Public traffic cannot exhaust upstream XposedOrNot quotas.                                                        | Hash-keyed short-lived lookup cache and request rate limiting verified.                                      | Proposed |
| M3: Weighted Risk Scoring             | Score reflects breach recency and sensitive data classes in addition to count.                                    | Scoring weights documented, tested, and aligned with UI advisory copy.                                       | Later    |

## Prioritized Backlog

### P0: Surface upstream provider failures explicitly

**Outcome:** Users are informed when XposedOrNot is unreachable instead of seeing `0 breaches` (`Low Risk`).

Acceptance criteria:

- Return HTTP `502` with `{ "detail": "..." }` when `api.xposedornot.com` returns non-404 5xx/429 responses or fails over the network.
- Keep `404` (no breaches found for email) mapped to `200` with `breaches: []`.
- Verify `ScoreCard` / error notice state displays the failure message clearly.

### P0: Add automated tests for `/exposure/check` and client helpers

**Outcome:** Core normalization, sorting, metadata enrichment, and scoring can be verified offline.

Acceptance criteria:

- Test valid, invalid (`400`), empty (`404`), detailed, and name-only upstream payloads using mocked `fetch`.
- Test newest-first `breachDate` sorting and score boundary transitions (`0`, `20`, `40`, `60`, `80`, `100`).

### P1: Add rate limiting and per-email response caching

**Outcome:** Repeated checks for the same normalized email reuse short-lived results without hitting XposedOrNot every time.

Acceptance criteria:

- Cache normalized lookups using a one-way cryptographic hash key with a short TTL.
- Enforce per-client rate limits on `POST /exposure/check` with HTTP `429` feedback.

## Definition Of Done

- Acceptance criteria are verified against running code.
- Related documentation in `docs/` and `API-Reference.MD` is updated alongside code changes.
- `npm run build` succeeds without build errors.
