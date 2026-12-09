# Roadmap And Backlog

**Status:** Prioritized sequencing based on the current full-stack SvelteKit codebase  
**Last updated:** 2026-12-09

## Milestones

| Milestone                                   | Outcome                                                                                                              | Exit Criteria                                                                                               | Status   |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | -------- |
| M0: Unified SvelteKit + Multi-Page Baseline | Single Node app with Email Scanner (`/`), Domain Lookup (`/domain`), API Status (`/status`), and responsive `/docs`. | App builds (`npm run build`), `/health` and `/docs` serve cleanly, docs match code.                         | Complete |
| M1: Upstream Resilience & Testing           | Upstream outages surface accurately on email checks and core logic is regression-tested.                             | Explicit `502` handling for non-404 email provider errors; automated unit tests for scoring and parsing.    | Proposed |
| M2: Per-Client Quota & Abuse Protection     | Public traffic cannot exhaust upstream XposedOrNot quotas.                                                           | Per-client rate limiting (`429`) and hash-keyed cache keys layered onto existing 15m cache and 1s throttle. | Proposed |
| M3: Weighted Risk Scoring                   | Score reflects breach recency and sensitive data classes in addition to incident/paste counts.                       | Scoring weights documented, tested, and aligned with UI advisory copy.                                      | Later    |

## Prioritized Backlog

### P0: Surface upstream provider failures explicitly on email checks

**Outcome:** Users are informed when XposedOrNot is unreachable instead of seeing `0 breaches` (`Low Risk`).

Acceptance criteria:

- Return HTTP `502` with `{ "detail": "..." }` when `api.xposedornot.com` returns non-404 5xx/429 responses or fails over the network during `checkEmailWithCache`.
- Keep `404` (no breaches found for email) mapped to `200` with `breaches: []`.
- Verify the error notice banner on `/` displays the failure message clearly.

### P0: Add automated tests for `/exposure/check` and client helpers

**Outcome:** Core normalization, sorting, metadata enrichment, and scoring can be verified offline.

Acceptance criteria:

- Test valid, invalid (`400`), empty (`404`), detailed, and name-only upstream payloads using mocked `fetch`.
- Test domain normalization (`https://`, `www.`, paths) and both spaced and camelCase upstream wrapper keys in `searchDomainBreaches`.
- Test newest-first `breachDate` sorting and score boundary transitions (`0`, `20`, `40`, `60`, `80`, `100`).

### P1: Add per-client rate limiting and hashed cache keys

**Outcome:** Repeated public requests cannot exhaust upstream XposedOrNot quotas or store raw email keys in memory.

Acceptance criteria:

- Key the existing 15-minute `Map` cache in `src/lib/server/xposedOrNot.ts` using a one-way cryptographic hash of normalized inputs.
- Enforce per-client rate limits on `POST /exposure/check` with HTTP `429` feedback.

## Definition Of Done

- Acceptance criteria are verified against running code.
- Related documentation in `docs/` and `API-Reference.MD` is updated alongside code changes.
- `npm run build` and `npm run lint` succeed without errors.
