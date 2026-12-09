# API Contract

**Status:** Canonical contract derived from `src/routes/exposure/check/+server.ts` and `src/routes/health/+server.ts`  
**Base path:** `/` (same origin by default)  
**Last updated:** 2026-12-09

## `POST /exposure/check`

Dispatches email exposure checks (`action: "email"`, default) and public corporate domain breach audits (`action: "domain"`), returning normalized, newest-first sorted results.

### Email Check Request (`action: "email"`)

```http
POST /exposure/check
Content-Type: application/json
```

```json
{
  "email": "test@example.com",
  "action": "email"
}
```

Validates that `email` is a non-empty string containing `@`. The server trims whitespace and converts the address to lowercase before querying `src/lib/server/xposedOrNot.ts`.

### Email Check Success Response (`200 OK`)

```json
{
  "email": "test@example.com",
  "score": 40,
  "level": "Medium",
  "breaches": [
    {
      "breachName": "ExampleBreach",
      "breachDate": "2024-06-01T00:00:00+00:00",
      "dataClasses": ["Email addresses", "Passwords"],
      "description": "Incident summary",
      "industry": "Technology",
      "passwordRisk": "plaintext",
      "recordsCount": 1250000
    }
  ],
  "pastes": [],
  "analytics": null
}
```

#### Email Field Definitions

| Field                    | Type                                        | Description                                                                                                 |
| ------------------------ | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `email`                  | `string`                                    | Trimmed, lowercased email address that was checked.                                                         |
| `score`                  | `number`                                    | Integer from `0` to `100`, computed as `min(100, breaches.length * 20 + pastes.length * 5)`.                |
| `level`                  | `"Low" \| "Medium" \| "High" \| "Critical"` | Risk band: `Low` (`0–20`), `Medium` (`21–50`), `High` (`51–75`), `Critical` (`76–100`).                     |
| `breaches`               | `Breach[]`                                  | Breach records sorted by `breachDate` descending (dated breaches first, then alphabetical by `breachName`). |
| `breaches[].breachName`  | `string`                                    | Incident or breach source name.                                                                             |
| `breaches[].breachDate`  | `string \| undefined`                       | Optional ISO-compatible date string from upstream details or the cached `/v1/breaches` metadata map.        |
| `breaches[].dataClasses` | `string[]`                                  | Exposed data categories (empty array if unavailable).                                                       |
| `pastes`                 | `PasteLeak[] \| undefined`                  | Public paste leak entries matched for the email address.                                                    |
| `analytics`              | `BreachMetrics \| null \| undefined`        | Optional XposedOrNot password strength, risk score, and yearwise breach distribution metrics.               |

### Domain Audit Request (`action: "domain"`)

```http
POST /exposure/check
Content-Type: application/json
```

```json
{
  "domain": "twitter.com",
  "action": "domain"
}
```

Strips protocol prefixes, `www.`, and trailing paths before querying `GET /v1/breaches?domain={domain}` via `searchDomainBreaches`.

### Domain Audit Success Response (`200 OK`)

```json
{
  "domain": "twitter.com",
  "isExposed": true,
  "breaches": [
    {
      "breachName": "Twitter",
      "breachDate": "2023-01-01",
      "dataClasses": ["Email addresses", "Usernames"],
      "description": "Public dataset exposure",
      "industry": "Social Media",
      "passwordRisk": "none",
      "recordsCount": 200000000
    }
  ]
}
```

### Error Behavior

| Status | Meaning                                                       | Response Body              |
| ------ | ------------------------------------------------------------- | -------------------------- |
| `400`  | Invalid JSON body, invalid/missing `email`, or empty `domain` | `{ "detail": "<reason>" }` |
| `500`  | Domain audit upstream failure or unhandled lookup error       | `{ "detail": "<reason>" }` |

> **Current upstream fallback behavior:** For email checks, non-404 upstream HTTP errors or network failures when calling `api.xposedornot.com` are logged via `console.warn` on the server and currently resolve with `breaches: []` (`score: 0`, `level: "Low"`). Returning an explicit `502` status on upstream failure is tracked in [roadmap.md](roadmap.md).

## `GET /health`

Lightweight liveness probe configured in `render.yaml`:

```json
{
  "status": "UP"
}
```

## `GET /api/status`

Server-side telemetry probe implemented in [`src/routes/api/status/+server.ts`](../src/routes/api/status/+server.ts). Checks upstream XposedOrNot reachability and latency alongside internal route operational status (`SystemStatusReport`).

## Frontend Client Integration

`checkExposure(email)`, `checkDomain(domain)`, and `checkSystemStatus()` in [`src/lib/api/exposure.ts`](../src/lib/api/exposure.ts) resolve lookup URLs from:

```env
PUBLIC_API_BASE_URL=
PUBLIC_EXPOSURE_CHECK_PATH=/exposure/check
```

When `PUBLIC_API_BASE_URL` is unset, requests go directly to `/exposure/check` on the SvelteKit server origin. TypeScript interfaces live in [`src/lib/types/exposure.ts`](../src/lib/types/exposure.ts).

## Source Of Truth

[`src/routes/exposure/check/+server.ts`](../src/routes/exposure/check/+server.ts), [`src/lib/server/xposedOrNot.ts`](../src/lib/server/xposedOrNot.ts), [`src/lib/server/scoring.ts`](../src/lib/server/scoring.ts), and [`src/lib/types/exposure.ts`](../src/lib/types/exposure.ts) are authoritative for the wire contract. See [`API-Reference.MD`](../API-Reference.MD) for TypeScript types and sequence diagrams.
