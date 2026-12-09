import type {
  Breach,
  BreachMetrics,
  ExposureResult,
  PasteLeak,
} from "$lib/types/exposure";
import { TtlCache } from "./cache";
import {
  calculateExposureScore,
  normalizeDomain,
  normalizeEmail,
  sortBreachesNewestFirst,
  splitDataClasses,
} from "./scoring";

export interface PublicDomainBreach {
  "Breach ID": string;
  "Breached Date": string;
  Domain: string;
  "Exposed Data": string;
  "Exposed Records": number;
  "Exposure Description": string;
  Industry: string;
  Logo: string;
  "Password Risk": string;
  Searchable: string;
  Sensitive: string;
  Verified: string;
}

interface BreachMetadata {
  breachedDate?: string;
  exposedData: string[];
  description?: string;
  industry?: string;
  passwordRisk?: string;
  recordsCount?: number;
}

type RawRecord = Record<string, unknown>;

const BASE_URL = "https://api.xposedornot.com/v1";
const USER_AGENT = "ExposureWatch/2.0";
const LOOKUP_TTL_MS = 15 * 60 * 1000; // 15 minutes
const METADATA_TTL_MS = 60 * 60 * 1000; // 1 hour
const MIN_REQUEST_INTERVAL_MS = 1050;

const emailCache = new TtlCache<ExposureResult>(LOOKUP_TTL_MS);
const domainCache = new TtlCache<PublicDomainBreach[]>(LOOKUP_TTL_MS);
const metadataCache = new TtlCache<Map<string, BreachMetadata>>(
  METADATA_TTL_MS,
);

let lastRequestTime = 0;

async function rateLimitedFetch(
  url: string,
  init?: RequestInit,
): Promise<Response> {
  const now = Date.now();
  const elapsed = now - lastRequestTime;
  if (elapsed < MIN_REQUEST_INTERVAL_MS) {
    await new Promise((resolve) =>
      setTimeout(resolve, MIN_REQUEST_INTERVAL_MS - elapsed),
    );
  }
  lastRequestTime = Date.now();

  return fetch(url, {
    ...init,
    headers: {
      "User-Agent": USER_AGENT,
      ...init?.headers,
    },
  });
}

function pickString(record: RawRecord, ...keys: string[]): string | undefined {
  for (const key of keys) {
    const val = record[key];
    if (typeof val === "string" && val.trim().length > 0) {
      return val.trim();
    }
  }
  return undefined;
}

function pickNumber(record: RawRecord, ...keys: string[]): number | undefined {
  for (const key of keys) {
    const val = record[key];
    if (typeof val === "number" && Number.isFinite(val)) return val;
    if (typeof val === "string" && val.trim() !== "") {
      const parsed = Number(val);
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return undefined;
}

function normalizeDomainBreach(rawItem: RawRecord): PublicDomainBreach {
  const exposedData = splitDataClasses(
    rawItem["Exposed Data"] ?? rawItem.exposedData,
  );

  return {
    "Breach ID":
      pickString(rawItem, "Breach ID", "breachID", "name", "Breach") ?? "",
    "Breached Date":
      pickString(
        rawItem,
        "Breached Date",
        "breachedDate",
        "addedDate",
        "xposed_date",
      ) ?? "",
    Domain: pickString(rawItem, "Domain", "domain") ?? "",
    "Exposed Data": exposedData.join("; "),
    "Exposed Records":
      pickNumber(
        rawItem,
        "Exposed Records",
        "exposedRecords",
        "xposed_records",
      ) ?? 0,
    "Exposure Description":
      pickString(
        rawItem,
        "Exposure Description",
        "exposureDescription",
        "details",
        "description",
      ) ?? "",
    Industry: pickString(rawItem, "Industry", "industry") ?? "",
    Logo: pickString(rawItem, "Logo", "logo") ?? "",
    "Password Risk":
      pickString(rawItem, "Password Risk", "passwordRisk", "password_risk") ??
      "",
    Searchable: pickString(rawItem, "Searchable", "searchable") ?? "",
    Sensitive: pickString(rawItem, "Sensitive", "sensitive") ?? "",
    Verified: pickString(rawItem, "Verified", "verified") ?? "",
  };
}

function extractBreachesArray(payload: RawRecord): RawRecord[] {
  const candidate =
    payload["Exposed Breaches"] ??
    payload.ExposedBreaches ??
    payload.exposedBreaches ??
    payload.Breaches ??
    payload.breaches;

  return Array.isArray(candidate)
    ? candidate.filter(
        (item): item is RawRecord => typeof item === "object" && item !== null,
      )
    : [];
}

/**
 * Search public breaches for a domain (GET /v1/breaches?domain={domain}).
 */
export async function searchDomainBreaches(
  domain: string,
): Promise<PublicDomainBreach[]> {
  const cleaned = normalizeDomain(domain);
  if (!cleaned) return [];

  const cached = domainCache.get(cleaned);
  if (cached) return cached;

  const res = await rateLimitedFetch(
    `${BASE_URL}/breaches?domain=${encodeURIComponent(cleaned)}`,
  );

  if (res.status === 404) {
    domainCache.set(cleaned, []);
    return [];
  }

  if (!res.ok) {
    throw new Error(`Domain lookup failed (${res.status})`);
  }

  const raw = (await res.json()) as RawRecord;
  const normalized = extractBreachesArray(raw).map(normalizeDomainBreach);

  // Safeguard filter in case edge caching returns the full catalog
  const filtered = normalized.filter(
    (item) => normalizeDomain(item.Domain) === cleaned,
  );

  domainCache.set(cleaned, filtered);
  return filtered;
}

export function mapDomainBreachesToReport(
  records: PublicDomainBreach[],
): Breach[] {
  const mapped: Breach[] = records.map((b) => ({
    breachName: b["Breach ID"],
    breachDate: b["Breached Date"] || undefined,
    dataClasses: splitDataClasses(b["Exposed Data"]),
    description: b["Exposure Description"] || undefined,
    industry: b.Industry || undefined,
    passwordRisk: b["Password Risk"] || undefined,
    recordsCount: b["Exposed Records"] || undefined,
  }));

  return sortBreachesNewestFirst(mapped);
}

async function getBreachMetadata(): Promise<Map<string, BreachMetadata>> {
  const cached = metadataCache.get("catalog");
  if (cached) return cached;

  try {
    const res = await rateLimitedFetch(`${BASE_URL}/breaches`);
    if (res.ok) {
      const data = (await res.json()) as RawRecord;
      const entries = extractBreachesArray(data);
      if (entries.length > 0) {
        const map = new Map<string, BreachMetadata>();
        for (const item of entries) {
          const id = pickString(
            item,
            "Breach ID",
            "breachID",
            "name",
            "Breach",
          );
          if (!id) continue;

          map.set(id.toLowerCase(), {
            breachedDate: pickString(
              item,
              "Breached Date",
              "breachedDate",
              "addedDate",
              "xposed_date",
            ),
            exposedData: splitDataClasses(
              item["Exposed Data"] ?? item.exposedData,
            ),
            description: pickString(
              item,
              "Exposure Description",
              "exposureDescription",
              "details",
              "description",
            ),
            industry: pickString(item, "Industry", "industry"),
            passwordRisk: pickString(
              item,
              "Password Risk",
              "passwordRisk",
              "password_risk",
            ),
            recordsCount: pickNumber(
              item,
              "Exposed Records",
              "exposedRecords",
              "xposed_records",
              "recordsCount",
            ),
          });
        }
        metadataCache.set("catalog", map);
        return map;
      }
    }
  } catch (err) {
    console.warn("Failed to load breach metadata from XposedOrNot:", err);
  }

  return new Map();
}

async function getBreachAnalytics(
  email: string,
): Promise<BreachMetrics | null> {
  try {
    const res = await rateLimitedFetch(
      `${BASE_URL}/breach-analytics?email=${encodeURIComponent(email)}`,
    );
    if (res.ok) {
      const data = (await res.json()) as { BreachMetrics?: BreachMetrics };
      return data.BreachMetrics ?? null;
    }
  } catch (err) {
    console.warn("Failed to fetch breach analytics:", err);
  }
  return null;
}

function parseEmailBreaches(
  data: RawRecord,
  metadataMap: Map<string, BreachMetadata>,
): Breach[] {
  const breaches: Breach[] = [];
  const detailed = data.breach_details ?? data.breachDetails;

  if (Array.isArray(detailed)) {
    for (const rawEntry of detailed) {
      if (typeof rawEntry !== "object" || rawEntry === null) continue;
      const entry = rawEntry as RawRecord;
      const name = pickString(entry, "name", "breach", "Name", "Breach");
      if (!name) continue;

      const meta = metadataMap.get(name.toLowerCase());
      const exposed = splitDataClasses(
        entry.exposed_data ?? entry.xposed_data ?? entry.exposedData,
      );

      breaches.push({
        breachName: name,
        breachDate:
          pickString(entry, "breachedDate", "breach_date") ??
          meta?.breachedDate,
        dataClasses: exposed.length > 0 ? exposed : (meta?.exposedData ?? []),
        description: pickString(entry, "details") ?? meta?.description,
        industry: pickString(entry, "industry") ?? meta?.industry,
        passwordRisk: pickString(entry, "password_risk") ?? meta?.passwordRisk,
        recordsCount: pickNumber(entry, "xposed_records") ?? meta?.recordsCount,
      });
    }
    return breaches;
  }

  const nestedNames = data.breaches ?? data.Breaches;
  if (Array.isArray(nestedNames)) {
    for (const group of nestedNames) {
      if (!Array.isArray(group)) continue;
      for (const item of group) {
        if (typeof item !== "string" || !item.trim()) continue;
        const name = item.trim();
        const meta = metadataMap.get(name.toLowerCase());
        breaches.push({
          breachName: name,
          breachDate: meta?.breachedDate,
          dataClasses: meta?.exposedData ?? [],
          description: meta?.description,
          industry: meta?.industry,
          passwordRisk: meta?.passwordRisk,
          recordsCount: meta?.recordsCount,
        });
      }
    }
  }

  return breaches;
}

function parsePastes(pasteData: RawRecord): PasteLeak[] {
  const rawPastes = pasteData.pastes ?? pasteData.Paste;
  if (!Array.isArray(rawPastes)) return [];

  return rawPastes
    .filter(
      (item): item is RawRecord => typeof item === "object" && item !== null,
    )
    .map((p) => ({
      source: pickString(p, "Source", "source", "site") ?? "Pastebin",
      date: pickString(p, "Date", "date", "DateTime"),
      id: pickString(p, "Id", "id", "ID"),
      title: pickString(p, "Title", "title"),
    }));
}

export async function checkEmailWithCache(
  email: string,
): Promise<ExposureResult> {
  const normalized = normalizeEmail(email);
  const cached = emailCache.get(normalized);
  if (cached) return cached;

  let breaches: Breach[] = [];
  let pastes: PasteLeak[] = [];
  let analytics: BreachMetrics | null = null;

  try {
    const [metadataMap, emailRes, pasteRes, analyticsData] = await Promise.all([
      getBreachMetadata(),
      rateLimitedFetch(
        `${BASE_URL}/check-email/${encodeURIComponent(normalized)}?details=true`,
      ),
      rateLimitedFetch(
        `${BASE_URL}/paste-account/${encodeURIComponent(normalized)}`,
      ),
      getBreachAnalytics(normalized),
    ]);

    analytics = analyticsData;

    if (emailRes.ok) {
      const data = (await emailRes.json()) as RawRecord;
      if (data && !data.Error) {
        breaches = parseEmailBreaches(data, metadataMap);
      }
    }

    if (pasteRes.ok) {
      const pasteData = (await pasteRes.json()) as RawRecord;
      if (pasteData && !pasteData.Error) {
        pastes = parsePastes(pasteData);
      }
    }
  } catch (err) {
    console.warn("Failed to reach XposedOrNot API:", err);
  }

  const sortedBreaches = sortBreachesNewestFirst(breaches);
  const { score, level } = calculateExposureScore(
    sortedBreaches.length,
    pastes.length,
  );

  const result: ExposureResult = {
    email: normalized,
    score,
    level,
    breaches: sortedBreaches,
    pastes,
    analytics,
  };

  emailCache.set(normalized, result);
  return result;
}

export async function checkUpstreamHealth(): Promise<{
  ok: boolean;
  latencyMs: number | null;
  statusCode: number | null;
}> {
  const start = performance.now();
  try {
    const res = await fetch(`${BASE_URL}/breaches`, {
      method: "GET",
      headers: { "User-Agent": USER_AGENT },
    });
    return {
      ok: res.ok,
      latencyMs: Math.round(performance.now() - start),
      statusCode: res.status,
    };
  } catch {
    return {
      ok: false,
      latencyMs: null,
      statusCode: null,
    };
  }
}
