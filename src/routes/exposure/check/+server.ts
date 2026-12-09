import { json } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import {
  checkEmailWithCache,
  searchDomainBreaches,
} from "$lib/server/xposedOrNot";

export const POST: RequestHandler = async ({ request }) => {
  let body: any = {};
  try {
    body = await request.json();
  } catch {
    return json({ detail: "Invalid JSON body" }, { status: 400 });
  }

  const action = body.action || "email";

  if (action === "domain") {
    const domain = (body.domain || "").trim().toLowerCase();
    if (!domain) {
      return json(
        { detail: "Domain is required for domain monitoring" },
        { status: 400 },
      );
    }

    try {
      const cleanedDomain = domain
        .replace(/^https?:\/\//, "")
        .replace(/^www\./, "")
        .replace(/\/.*$/, "");
      const publicBreaches = await searchDomainBreaches(cleanedDomain);
      const breaches = publicBreaches
        .map((b) => ({
          breachName: b["Breach ID"],
          breachDate: b["Breached Date"] || undefined,
          dataClasses:
            typeof b["Exposed Data"] === "string"
              ? b["Exposed Data"]
                  .split(/[;,]/)
                  .map((s) => s.trim())
                  .filter(Boolean)
              : [],
          description: b["Exposure Description"] || undefined,
          industry: b["Industry"] || undefined,
          passwordRisk: b["Password Risk"] || undefined,
          recordsCount: b["Exposed Records"] || undefined,
        }))
        .sort((a, b) => {
          if (a.breachDate && b.breachDate) {
            return (
              new Date(b.breachDate).getTime() -
              new Date(a.breachDate).getTime()
            );
          }
          if (a.breachDate) return -1;
          if (b.breachDate) return 1;
          return a.breachName.localeCompare(b.breachName);
        });

      return json({
        domain: cleanedDomain,
        isExposed: breaches.length > 0,
        breaches,
      });
    } catch (err) {
      return json(
        { detail: "Domain monitoring query failed" },
        { status: 500 },
      );
    }
  }

  // Default action: Email exposure check (cached)
  const email = (body.email || "").trim().toLowerCase();
  if (!email || !email.includes("@")) {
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
