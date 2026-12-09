import { json } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import {
  isValidEmail,
  normalizeDomain,
  normalizeEmail,
} from "$lib/server/scoring";
import {
  checkEmailWithCache,
  mapDomainBreachesToReport,
  searchDomainBreaches,
} from "$lib/server/xposedOrNot";

interface ExposureRequestBody {
  action?: "email" | "domain";
  email?: string;
  domain?: string;
}

export const POST: RequestHandler = async ({ request }) => {
  let body: ExposureRequestBody;
  try {
    body = (await request.json()) as ExposureRequestBody;
  } catch {
    return json({ detail: "Invalid JSON body" }, { status: 400 });
  }

  const action = body?.action ?? "email";

  if (action === "domain") {
    const cleanedDomain = normalizeDomain(body.domain ?? "");
    if (!cleanedDomain) {
      return json(
        { detail: "Domain is required for domain lookup" },
        { status: 400 },
      );
    }

    try {
      const publicBreaches = await searchDomainBreaches(cleanedDomain);
      const breaches = mapDomainBreachesToReport(publicBreaches);
      return json({
        domain: cleanedDomain,
        isExposed: breaches.length > 0,
        breaches,
      });
    } catch (err) {
      return json(
        {
          detail: err instanceof Error ? err.message : "Domain lookup failed",
        },
        { status: 500 },
      );
    }
  }

  const email = normalizeEmail(body.email ?? "");
  if (!isValidEmail(email)) {
    return json(
      { detail: "A valid email address is required" },
      { status: 400 },
    );
  }

  try {
    const result = await checkEmailWithCache(email);
    return json(result);
  } catch (err) {
    return json(
      { detail: err instanceof Error ? err.message : "Exposure check failed" },
      { status: 500 },
    );
  }
};
