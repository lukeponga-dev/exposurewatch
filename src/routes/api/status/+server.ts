import { json } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import { checkUpstreamHealth } from "$lib/server/xposedOrNot";
import type { SystemStatusReport } from "$lib/types/exposure";

export const GET: RequestHandler = async () => {
  const upstream = await checkUpstreamHealth();

  const report: SystemStatusReport = {
    checkedAt: new Date().toISOString(),
    healthOk: true,
    upstreamOk: upstream.ok,
    upstreamLatencyMs: upstream.latencyMs,
    upstreamStatusCode: upstream.statusCode,
    endpoints: [
      {
        method: "GET",
        path: "/health",
        description: "Application liveness probe",
        operational: true,
      },
      {
        method: "POST",
        path: "/exposure/check",
        description: "Server-side email & domain lookup proxy",
        operational: true,
      },
      {
        method: "GET",
        path: "/v1/breaches",
        description: "XposedOrNot breach catalog & domain query",
        operational: upstream.ok,
      },
      {
        method: "GET",
        path: "/v1/check-email/{email}",
        description: "XposedOrNot email breach lookup",
        operational: upstream.ok,
      },
      {
        method: "GET",
        path: "/v1/paste-account/{email}",
        description: "XposedOrNot paste leak lookup",
        operational: upstream.ok,
      },
      {
        method: "GET",
        path: "/v1/breach-analytics",
        description: "XposedOrNot password strength & timeline metrics",
        operational: upstream.ok,
      },
    ],
  };

  return json(report);
};
