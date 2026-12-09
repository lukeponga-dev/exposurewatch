# API Contract

**Status:** Canonical contract derived from `src/routes/exposure/check/+server.ts` and `src/routes/health/+server.ts`  
**Base path:** `/` (same origin by default)  
**Last updated:** 2026-12-08

## `POST /exposure/check`

Checks whether an email address appears in known public breach data and returns a normalized, sorted exposure report.

### JSON Request

```http
POST /exposure/check
Content-Type: application/json
```

```json
{
  "email": "test@example.com"
}
```

### Form Request

```http
POST /exposure/check
Content-Type: application/x-www-form-urlencoded
```

```text
email=test@example.com
```

Both request formats validate that `email` is a non-empty string containing `@`. The server trims whitespace and converts the address to lowercase before querying XposedOrNot.

### Success Response (`200 OK`)

```json
{
  "email": "test@example.com",
  "score": 40,
  "level": "Medium",
  "breaches": [
    {
      "breachName": "ExampleBreach",
      "breachDate": "2024-06-01T00:00:00+00:00",
      "dataClasses": ["Email addresses", "Passwords"]
    }
  ]
}
```

#### Field Definitions

| Field                    | Type                                        | Description                                                                                                 |
| ------------------------ | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `email`                  | `string`                                    | Trimmed, lowercased email address that was checked.                                                         |
| `score`                  | `number`                                    | Integer from `0` to `100`, computed as `min(100, breaches.length * 20)`.                                    |
| `level`                  | `"Low" \| "Medium" \| "High" \| "Critical"` | Risk band: `Low` (`0–20`), `Medium` (`21–50`), `High` (`51–75`), `Critical` (`76–100`).                     |
| `breaches`               | `Breach[]`                                  | Breach records sorted by `breachDate` descending (dated breaches first, then alphabetical by `breachName`). |
| `breaches[].breachName`  | `string`                                    | Incident or breach source name.                                                                             |
| `breaches[].breachDate`  | `string \| undefined`                       | Optional ISO-compatible date string from upstream details or the cached `/v1/breaches` catalog.             |
| `breaches[].dataClasses` | `string[]`                                  | Exposed data categories (empty array if unavailable).                                                       |

### Error Behavior

| Status | Meaning                                                                                      | Response Body              |
| ------ | -------------------------------------------------------------------------------------------- | -------------------------- |
| `400`  | Invalid JSON body, invalid form data, unsupported `Content-Type`, or missing/invalid `email` | `{ "detail": "<reason>" }` |

> **Current upstream fallback behavior:** Non-404 upstream HTTP errors or network failures when calling `api.xposedornot.com` are logged via `console.warn` on the server and currently resolve with `breaches: []` (`score: 0`, `level: "Low"`). Returning an explicit `502` status on upstream failure is tracked as a hardening item in [roadmap.md](roadmap.md).

## `GET /health`

Lightweight liveness probe configured in `render.yaml`:

```json
{
  "status": "UP"
}
```

## Frontend Client Integration

`checkExposure(email: string): Promise<ExposureResult>` in [`src/lib/api/exposure.ts`](../src/lib/api/exposure.ts) resolves the request URL from:

```env
PUBLIC_API_BASE_URL=
PUBLIC_EXPOSURE_CHECK_PATH=/exposure/check
```

When `PUBLIC_API_BASE_URL` is unset, requests go directly to `/exposure/check` on the SvelteKit server origin. TypeScript interfaces live in [`src/lib/types/exposure.ts`](../src/lib/types/exposure.ts).

## Source Of Truth

[`src/routes/exposure/check/+server.ts`](../src/routes/exposure/check/+server.ts) and [`src/lib/types/exposure.ts`](../src/lib/types/exposure.ts) are authoritative for the wire contract. See [`API-Reference.MD`](../API-Reference.MD) for TypeScript types and sequence diagrams.
