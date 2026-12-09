# Full API Reference (Frontend + Server Routes)

> See the [Canonical API Contract](docs/api.md) and [README](README.md) for setup and operational notes.

## 1. `POST /exposure/check`

Implemented in [`src/routes/exposure/check/+server.ts`](src/routes/exposure/check/+server.ts).

### Request

```http
POST {PUBLIC_API_BASE_URL}{PUBLIC_EXPOSURE_CHECK_PATH}
Content-Type: application/json
```

Default path when `PUBLIC_API_BASE_URL` is empty: `POST /exposure/check`. Also accepts `application/x-www-form-urlencoded` (`email=...`).

### Body

```json
{
  "email": "you@example.com"
}
```

### Response (`200 OK`)

```json
{
  "email": "you@example.com",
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

### Status Codes

| Code  | Meaning                                                                         |
| ----- | ------------------------------------------------------------------------------- |
| `200` | Exposure report returned (`score`, `level`, and `breaches` sorted newest-first) |
| `400` | Invalid JSON/form payload, unsupported `Content-Type`, or invalid email string  |

---

## 2. `GET /health`

Implemented in [`src/routes/health/+server.ts`](src/routes/health/+server.ts).

```json
{
  "status": "UP"
}
```

---

## 3. Frontend API Wrapper

`checkExposure(email: string): Promise<ExposureResult>` located in [`src/lib/api/exposure.ts`](src/lib/api/exposure.ts).

### Shared Types (`src/lib/types/exposure.ts`)

```typescript
export type ExposureLevel = "Low" | "Medium" | "High" | "Critical";

export interface Breach {
  breachName: string;
  breachDate?: string;
  dataClasses: string[];
}

export interface ExposureResult {
  email: string;
  score: number;
  level: ExposureLevel;
  breaches: Breach[];
}
```

---

## 4. Sequence & Deployment Diagrams

### Email Exposure Check Flow

```mermaid
sequenceDiagram
    participant U as User
    participant P as +page.svelte
    participant F as EmailCheckForm.svelte
    participant API as checkExposure (exposure.ts)
    participant S as /exposure/check/+server.ts
    participant X as XposedOrNot API

    U->>F: Enter email & submit
    F->>P: onCheck(email)
    P->>API: checkExposure(email)
    API->>S: POST /exposure/check { email }
    S->>X: GET /v1/check-email/{email}?details=true
    S->>X: GET /v1/breaches (1h memory cache)
    X-->>S: Breach records + metadata
    S-->>API: ExposureResult JSON
    API-->>P: Resolved ExposureResult
    P-->>U: Render ScoreCard & BreachList
```

### Unified Runtime Deployment

```mermaid
flowchart LR
    U(User Browser)
    S(SvelteKit Node Server<br/>Docker · Port 3000)
    X(XposedOrNot API<br/>api.xposedornot.com)

    U -->|UI + /exposure/check| S
    S -->|Server-side lookup + 1h metadata cache| X
```
