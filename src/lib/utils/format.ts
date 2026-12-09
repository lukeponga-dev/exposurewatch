import type { Breach } from "$lib/types/exposure";

const SENSITIVE_KEYWORDS = [
  "password",
  "pin",
  "token",
  "credential",
  "hash",
  "social security",
];

export function formatBreachDate(dateStr?: string): string {
  if (!dateStr) return "Unknown date";
  try {
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

export function isSensitiveDataClass(dataClass: string): boolean {
  const normalized = dataClass.toLowerCase();
  return SENSITIVE_KEYWORDS.some((keyword) => normalized.includes(keyword));
}

export function hasSensitiveCredentials(breach: Breach): boolean {
  return breach.dataClasses.some(isSensitiveDataClass);
}
