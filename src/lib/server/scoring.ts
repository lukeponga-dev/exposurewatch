import type { Breach, ExposureLevel } from "$lib/types/exposure";

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return email.length > 0 && email.includes("@");
}

export function normalizeDomain(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/.*$/, "");
}

export function splitDataClasses(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  if (typeof value === "string") {
    return value
      .split(/[;,]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

export function sortBreachesNewestFirst(breaches: Breach[]): Breach[] {
  return [...breaches].sort((a, b) => {
    if (a.breachDate && b.breachDate) {
      return (
        new Date(b.breachDate).getTime() - new Date(a.breachDate).getTime()
      );
    }
    if (a.breachDate) return -1;
    if (b.breachDate) return 1;
    return a.breachName.localeCompare(b.breachName);
  });
}

export function calculateExposureScore(
  breachCount: number,
  pasteCount = 0,
): { score: number; level: ExposureLevel } {
  const score = Math.min(100, breachCount * 20 + pasteCount * 5);
  let level: ExposureLevel = "Low";

  if (score > 75) level = "Critical";
  else if (score > 50) level = "High";
  else if (score > 20) level = "Medium";

  return { score, level };
}
