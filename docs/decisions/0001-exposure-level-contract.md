# ADR-0001: Exposure Level Contract

**Status:** Accepted  
**Date:** 2026-10-01 (reconciled 2026-12-08)

## Context

Earlier iterations of the codebase had inconsistencies between lowercase/uppercase severity enums and whether the response echoed the normalized `email` address and `breachDate`. Frontend components and server serialization needed one unambiguous contract.

## Decision

The server route [`src/routes/exposure/check/+server.ts`](../../src/routes/exposure/check/+server.ts) and [`src/lib/types/exposure.ts`](../../src/lib/types/exposure.ts) define the canonical wire contract:

- `level` uses title-case values: `"Low" | "Medium" | "High" | "Critical"`.
- `email` is returned in trimmed, lowercased form on every `200` response.
- Each breach object includes `breachName`, optional `breachDate`, and `dataClasses`.

## Alternatives Considered

- **Uppercase-only enum (`LOW`, `MEDIUM`, `HIGH`):** Omitted `Critical` and diverged from UI labels.
- **Supporting dual casings:** Created unnecessary ambiguity across components and documentation.

## Consequences

- `ScoreCard.svelte`, `+page.svelte`, server scoring, and documentation all share one exact TypeScript contract (`ExposureResult`).
- UI styling converts `level.toLowerCase()` strictly inside CSS class bindings while keeping the wire payload stable.
