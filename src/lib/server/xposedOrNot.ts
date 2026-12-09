export interface BreachDetail {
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

export interface EmailExposureResult {
  email: string;
  score: number;
  level: "Low" | "Medium" | "High" | "Critical";
  breaches: BreachDetail[];
  pastes?: PasteLeak[];
  analytics?: BreachMetrics | null;
}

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

const BASE_URL = "https://api.xposedornot.com/v1";

const cache = new Map<string, { data: EmailExposureResult; expires: number }>();
const domainCache = new Map<
  string,
  { data: PublicDomainBreach[]; expires: number }
>();
const CACHE_TTL_MS = 15 * 60 * 1000; // 15-minute TTL

let lastRequestTime = 0;
async function rateLimitedFetch(
  url: string,
  init?: RequestInit,
): Promise<Response> {
  const now = Date.now();
  const elapsed = now - lastRequestTime;
  if (elapsed < 1050) {
    await new Promise((resolve) => setTimeout(resolve, 1050 - elapsed));
  }
  lastRequestTime = Date.now();
  return fetch(url, init);
}

function normalizeDomainBreach(
  rawItem: Record<string, any>,
): PublicDomainBreach {
  const rawExposed = rawItem["Exposed Data"] ?? rawItem.exposedData;
  const exposedDataStr = Array.isArray(rawExposed)
    ? rawExposed.join("; ")
    : typeof rawExposed === "string"
      ? rawExposed
      : "";

  return {
    "Breach ID": String(
      rawItem["Breach ID"] ??
        rawItem.breachID ??
        rawItem.name ??
        rawItem.Breach ??
        "",
    ),
    "Breached Date": String(
      rawItem["Breached Date"] ??
        rawItem.breachedDate ??
        rawItem.addedDate ??
        rawItem.xposed_date ??
        "",
    ),
    Domain: String(rawItem.Domain ?? rawItem.domain ?? ""),
    "Exposed Data": exposedDataStr,
    "Exposed Records": Number(
      rawItem["Exposed Records"] ??
        rawItem.exposedRecords ??
        rawItem.xposed_records ??
        0,
    ),
    "Exposure Description": String(
      rawItem["Exposure Description"] ??
        rawItem.exposureDescription ??
        rawItem.details ??
        rawItem.description ??
        "",
    ),
    Industry: String(rawItem.Industry ?? rawItem.industry ?? ""),
    Logo: String(rawItem.Logo ?? rawItem.logo ?? ""),
    "Password Risk": String(
      rawItem["Password Risk"] ??
        rawItem.passwordRisk ??
        rawItem.password_risk ??
        "",
    ),
    Searchable: String(rawItem.Searchable ?? rawItem.searchable ?? ""),
    Sensitive: String(rawItem.Sensitive ?? rawItem.sensitive ?? ""),
    Verified: String(rawItem.Verified ?? rawItem.verified ?? ""),
  };
}

/**
 * Search public breaches for a domain (GET /v1/breaches?domain={domain}).
 */
export async function searchDomainBreaches(
  domain: string,
): Promise<PublicDomainBreach[]> {
  const cleaned = domain
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/.*$/, "");

  if (!cleaned) {
    return [];
  }

  const now = Date.now();
  const cached = domainCache.get(cleaned);
  if (cached && cached.expires > now) {
    return cached.data;
  }

  const res = await rateLimitedFetch(
    `${BASE_URL}/breaches?domain=${encodeURIComponent(cleaned)}`,
    { headers: { "User-Agent": "ExposureWatch/2.0" } },
  );

  if (res.status === 404) {
    domainCache.set(cleaned, { data: [], expires: now + CACHE_TTL_MS });
    return [];
  }

  if (!res.ok) {
    throw new Error(`Domain lookup failed (${res.status})`);
  }

  const raw: Record<string, any> = await res.json();

  // Handle spaced, PascalCase, and camelCase wrapper keys safely
  const rawList =
    raw["Exposed Breaches"] ??
    raw.ExposedBreaches ??
    raw.exposedBreaches ??
    raw.Breaches ??
    [];

  if (!Array.isArray(rawList)) {
    domainCache.set(cleaned, { data: [], expires: now + CACHE_TTL_MS });
    return [];
  }

  const normalized = rawList.map((item) => normalizeDomainBreach(item));

  // Safeguard filter in case the CDN cache returns the full breach catalog
  const filtered = normalized.filter(
    (item) => item.Domain.toLowerCase().replace(/^www\./, "") === cleaned,
  );

  domainCache.set(cleaned, { data: filtered, expires: now + CACHE_TTL_MS });
  return filtered;
}

let breachMetadataCache: Map<string, any> | null = null;
let lastCacheFetch = 0;
const METADATA_TTL_MS = 60 * 60 * 1000; // 1 hour

async function getBreachMetadata(): Promise<Map<string, any>> {
  const now = Date.now();
  if (breachMetadataCache && now - lastCacheFetch < METADATA_TTL_MS) {
    return breachMetadataCache;
  }

  try {
    const res = await rateLimitedFetch(`${BASE_URL}/breaches`, {
      headers: { "User-Agent": "ExposureWatch/2.0" },
    });
    if (res.ok) {
      const data = await res.json();
      const breachesList =
        data["Exposed Breaches"] ||
        data.ExposedBreaches ||
        data.exposedBreaches ||
        data.Breaches ||
        data.breaches;
      if (Array.isArray(breachesList)) {
        const map = new Map<string, any>();
        for (const b of breachesList) {
          const id = (
            b["Breach ID"] ||
            b.breachID ||
            b.name ||
            b.Breach ||
            ""
          ).toLowerCase();
          if (id) {
            const rawExposed = b["Exposed Data"] ?? b.exposedData;
            map.set(id, {
              breachedDate:
                b["Breached Date"] ||
                b.breachedDate ||
                b.addedDate ||
                b.xposed_date ||
                undefined,
              exposedData: Array.isArray(rawExposed)
                ? rawExposed
                : typeof rawExposed === "string"
                  ? rawExposed
                      .split(/[;,]/)
                      .map((s: string) => s.trim())
                      .filter(Boolean)
                  : [],
              description:
                b["Exposure Description"] ||
                b.exposureDescription ||
                b.details ||
                b.description ||
                undefined,
              industry: b.Industry || b.industry || undefined,
              passwordRisk:
                b["Password Risk"] ||
                b.password_risk ||
                b.passwordRisk ||
                undefined,
              recordsCount:
                b["Exposed Records"] ||
                b.exposedRecords ||
                b.xposed_records ||
                b.recordsCount ||
                undefined,
            });
          }
        }
        breachMetadataCache = map;
        lastCacheFetch = now;
        return map;
      }
    }
  } catch (err) {
    console.warn("Failed to load breach metadata from XposedOrNot:", err);
  }

  return breachMetadataCache || new Map();
}

async function getBreachAnalytics(
  email: string,
): Promise<BreachMetrics | null> {
  try {
    const res = await rateLimitedFetch(
      `${BASE_URL}/breach-analytics?email=${encodeURIComponent(email)}`,
      { headers: { "User-Agent": "ExposureWatch/2.0" } },
    );
    if (res.ok) {
      const data = await res.json();
      return data.BreachMetrics || null;
    }
  } catch (err) {
    console.warn("Failed to fetch breach analytics:", err);
  }
  return null;
}

export async function checkEmailWithCache(
  email: string,
): Promise<EmailExposureResult> {
  const trimmedEmail = email.trim().toLowerCase();
  const now = Date.now();

  const cached = cache.get(trimmedEmail);
  if (cached && cached.expires > now) {
    return cached.data;
  }

  const breaches: BreachDetail[] = [];
  let pastes: PasteLeak[] = [];
  let analytics: BreachMetrics | null = null;

  try {
    const [metadataMap, upstreamRes, pasteRes, analyticsData] =
      await Promise.all([
        getBreachMetadata(),
        rateLimitedFetch(
          `${BASE_URL}/check-email/${encodeURIComponent(trimmedEmail)}?details=true`,
          { headers: { "User-Agent": "ExposureWatch/2.0" } },
        ),
        rateLimitedFetch(
          `${BASE_URL}/paste-account/${encodeURIComponent(trimmedEmail)}`,
          { headers: { "User-Agent": "ExposureWatch/2.0" } },
        ),
        getBreachAnalytics(trimmedEmail),
      ]);

    analytics = analyticsData;

    if (upstreamRes.ok) {
      const data = await upstreamRes.json();
      if (data && !data.Error) {
        const detailedBreaches = data.breach_details || data.breachDetails;
        if (Array.isArray(detailedBreaches)) {
          for (const b of detailedBreaches) {
            const name = b.name || b.breach || b.Name || b.Breach;
            if (name) {
              const meta = metadataMap.get(name.toLowerCase());
              let dataClasses: string[] = [];
              const rawData = b.exposed_data || b.xposed_data || b.exposedData;
              if (Array.isArray(rawData)) {
                dataClasses = rawData.filter(
                  (i: any) => typeof i === "string" && i.trim().length > 0,
                );
              } else if (typeof rawData === "string") {
                dataClasses = rawData
                  .split(/[;,]/)
                  .map((s: string) => s.trim())
                  .filter(Boolean);
              }
              if (dataClasses.length === 0 && meta?.exposedData) {
                dataClasses = meta.exposedData;
              }

              breaches.push({
                breachName: name,
                breachDate:
                  b.breachedDate || b.breach_date || meta?.breachedDate,
                dataClasses,
                description: b.details || meta?.description,
                industry: b.industry || meta?.industry,
                passwordRisk: b.password_risk || meta?.passwordRisk,
                recordsCount: b.xposed_records || meta?.recordsCount,
              });
            }
          }
        } else {
          const names = data.breaches || data.Breaches;
          if (Array.isArray(names)) {
            for (const group of names) {
              if (Array.isArray(group)) {
                for (const item of group) {
                  if (typeof item === "string" && item.trim().length > 0) {
                    const trimmed = item.trim();
                    const meta = metadataMap.get(trimmed.toLowerCase());
                    breaches.push({
                      breachName: trimmed,
                      breachDate: meta?.breachedDate,
                      dataClasses: meta?.exposedData || [],
                      description: meta?.description,
                      industry: meta?.industry,
                      passwordRisk: meta?.passwordRisk,
                      recordsCount: meta?.recordsCount,
                    });
                  }
                }
              }
            }
          }
        }
      }
    }

    if (pasteRes.ok) {
      const pasteData = await pasteRes.json();
      if (pasteData && !pasteData.Error) {
        const rawPastes = pasteData.pastes || pasteData.Paste || [];
        if (Array.isArray(rawPastes)) {
          pastes = rawPastes.map((p: any) => ({
            source: p.Source || p.source || p.site || "Pastebin",
            date: p.Date || p.date || p.DateTime || undefined,
            id: p.Id || p.id || p.ID || undefined,
            title: p.Title || p.title || undefined,
          }));
        }
      }
    }
  } catch (err) {
    console.warn("Failed to reach XposedOrNot API:", err);
  }

  breaches.sort((a, b) => {
    if (a.breachDate && b.breachDate) {
      return (
        new Date(b.breachDate).getTime() - new Date(a.breachDate).getTime()
      );
    }
    if (a.breachDate) return -1;
    if (b.breachDate) return 1;
    return a.breachName.localeCompare(b.breachName);
  });

  const score = Math.min(100, breaches.length * 20 + pastes.length * 5);
  let level: "Low" | "Medium" | "High" | "Critical" = "Low";
  if (score > 75) level = "Critical";
  else if (score > 50) level = "High";
  else if (score > 20) level = "Medium";

  const result: EmailExposureResult = {
    email: trimmedEmail,
    score,
    level,
    breaches,
    pastes,
    analytics,
  };

  cache.set(trimmedEmail, { data: result, expires: now + CACHE_TTL_MS });
  return result;
}
