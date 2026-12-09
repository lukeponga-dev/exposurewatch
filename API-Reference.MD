# Frontend SDK & Sequence Reference

**Status:** Current frontend client wrapper, types, and sequence flows  
**Last updated:** 2026-12-09

> See the [Canonical API Contract](docs/api.md) for HTTP request/response payloads, scoring rules, and status codes, and [`README.md`](README.md) for setup instructions.

## 1. Frontend API Wrappers

Implemented in [`src/lib/api/exposure.ts`](src/lib/api/exposure.ts). Requests target `{PUBLIC_API_BASE_URL}{PUBLIC_EXPOSURE_CHECK_PATH}` (defaulting to same-origin `POST /exposure/check`):

- `checkExposure(email: string): Promise<ExposureResult>` — sends `{ email, action: "email" }`
- `checkDomain(domain: string): Promise<{ domain: string; isExposed: boolean; breaches: Breach[] }>` — sends `{ domain, action: "domain" }`

## 2. Shared Types (`src/lib/types/exposure.ts`)

```typescript
export type ExposureLevel = "Low" | "Medium" | "High" | "Critical";

export interface Breach {
  breachName: string;
  breachDate?: string;
  dataClasses: string[];
  description?: string;
  industry?: string;
  passwordRisk?: string;
  recordsCount?: number;
}

export interface PasteLeak {
  source?: string;
  date?: string;
  id?: string;
  title?: string;
}

export interface BreachMetrics {
  passwords_strength?: Array<{
    EasyToCrack: number;
    PlainText: number;
    StrongHash: number;
    Unknown: number;
  }>;
  risk?: Array<{
    risk_label: string;
    risk_score: number;
  }>;
  yearwise_details?: Array<Record<string, number>>;
}

export interface ExposureResult {
  email: string;
  score: number;
  level: ExposureLevel;
  breaches: Breach[];
  pastes?: PasteLeak[];
  analytics?: BreachMetrics | null;
}
```

## 3. Sequence & Deployment Diagrams

### Email Exposure Check Flow

```mermaid
sequenceDiagram
    participant U as User
    participant P as +page.svelte
    participant F as EmailCheckForm.svelte
    participant API as checkExposure (exposure.ts)
    participant S as /exposure/check/+server.ts
    participant L as xposedOrNot.ts
    participant X as XposedOrNot API

    U->>F: Enter email & submit
    F->>P: onCheck(email)
    P->>API: checkExposure(email)
    API->>S: POST /exposure/check { email, action: "email" }
    S->>L: checkEmailWithCache(email)
    L->>X: GET /v1/check-email/{email}?details=true
    L->>X: GET /v1/paste-account/{email}
    L->>X: GET /v1/breach-analytics?email={email}
    L->>X: GET /v1/breaches (1h metadata cache)
    X-->>L: Breach records, pastes & analytics
    L-->>S: EmailExposureResult (15m cache)
    S-->>API: ExposureResult JSON
    API-->>P: Resolved ExposureResult
    P-->>U: Render ScoreCard & DetailedExposureReport
```

### Unified Runtime Deployment

```mermaid
flowchart LR
    U(User Browser)
    S(SvelteKit Node Server<br/>Docker · Port 3000)
    X(XposedOrNot API<br/>api.xposedornot.com)

    U -->|UI + /exposure/check| S
    S -->|Rate-limited lookup + 15m/1h cache| X
```
