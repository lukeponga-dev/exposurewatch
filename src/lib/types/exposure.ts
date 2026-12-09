export type ExposureLevel = "Low" | "Medium" | "High" | "Critical";

export interface Breach {
  breachName: string;
  breachDate?: string;
  dataClasses: string[];
}

export interface PasteLeak {
  source?: string;
  date?: string;
  id?: string;
  title?: string;
}

export interface ExposureResult {
  email: string;
  score: number;
  level: ExposureLevel;
  breaches: Breach[];
  pastes?: PasteLeak[];
}
