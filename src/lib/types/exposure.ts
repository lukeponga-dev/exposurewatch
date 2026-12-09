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

export interface DomainLookupResult {
  domain: string;
  isExposed: boolean;
  breaches: Breach[];
}

export interface EndpointCheck {
  method: "GET" | "POST";
  path: string;
  description: string;
  operational: boolean;
}

export interface SystemStatusReport {
  checkedAt: string;
  healthOk: boolean;
  upstreamOk: boolean;
  upstreamLatencyMs: number | null;
  upstreamStatusCode: number | null;
  endpoints: EndpointCheck[];
}
