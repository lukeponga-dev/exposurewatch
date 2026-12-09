import type {
  DomainLookupResult,
  ExposureResult,
  SystemStatusReport,
} from "$lib/types/exposure";

function resolveEndpointUrl(): string {
  const envBase = (import.meta.env.PUBLIC_API_BASE_URL as string) || "";
  const envPath =
    (import.meta.env.PUBLIC_EXPOSURE_CHECK_PATH as string) || "/exposure/check";

  const baseUrl = envBase.replace(/\/$/, "");
  const path = envPath.startsWith("/") ? envPath : `/${envPath}`;
  return `${baseUrl}${path}`;
}

async function postExposure<T>(payload: Record<string, string>): Promise<T> {
  const response = await fetch(resolveEndpointUrl(), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const problem = (await response.json()) as {
        detail?: string;
        title?: string;
      };
      message = problem.detail || problem.title || message;
    } catch {
      // Preserve HTTP status fallback if body is non-JSON
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

export function checkExposure(email: string): Promise<ExposureResult> {
  return postExposure<ExposureResult>({ email, action: "email" });
}

export function checkDomain(domain: string): Promise<DomainLookupResult> {
  return postExposure<DomainLookupResult>({ domain, action: "domain" });
}

export async function checkSystemStatus(): Promise<{
  healthOk: boolean;
  healthLatencyMs: number | null;
  report: SystemStatusReport | null;
}> {
  const healthStart = performance.now();
  let healthOk = false;
  let healthLatencyMs: number | null = null;

  try {
    const healthRes = await fetch("/health");
    healthOk = healthRes.ok;
    healthLatencyMs = Math.round(performance.now() - healthStart);
  } catch {
    healthOk = false;
  }

  try {
    const statusRes = await fetch("/api/status");
    const report = statusRes.ok
      ? ((await statusRes.json()) as SystemStatusReport)
      : null;
    return { healthOk, healthLatencyMs, report };
  } catch {
    return { healthOk, healthLatencyMs, report: null };
  }
}
