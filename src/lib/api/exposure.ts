import type { ExposureResult, Breach } from "$lib/types/exposure";

export async function checkExposure(email: string): Promise<ExposureResult> {
  const envBase = (import.meta.env.PUBLIC_API_BASE_URL as string) || "";
  const envPath =
    (import.meta.env.PUBLIC_EXPOSURE_CHECK_PATH as string) || "/exposure/check";

  const baseUrl = envBase.replace(/\/$/, "");
  const path = envPath.startsWith("/") ? envPath : `/${envPath}`;

  const response = await fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, action: "email" }),
  });

  if (!response.ok) {
    let message = `Exposure API returned ${response.status}`;
    try {
      const problem = (await response.json()) as {
        detail?: string;
        title?: string;
      };
      message = problem.detail || problem.title || message;
    } catch {}
    throw new Error(message);
  }

  return (await response.json()) as ExposureResult;
}

export async function checkDomain(
  domain: string,
): Promise<{ domain: string; isExposed: boolean; breaches: Breach[] }> {
  const envBase = (import.meta.env.PUBLIC_API_BASE_URL as string) || "";
  const envPath =
    (import.meta.env.PUBLIC_EXPOSURE_CHECK_PATH as string) || "/exposure/check";
  const baseUrl = envBase.replace(/\/$/, "");
  const path = envPath.startsWith("/") ? envPath : `/${envPath}`;

  const response = await fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ domain, action: "domain" }),
  });

  if (!response.ok) {
    throw new Error(`Domain check failed (${response.status})`);
  }

  return await response.json();
}
