import { headers } from "next/headers";

export async function siteOrigin(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  if (configured) return configured;
  try {
    const headerList = await headers();
    const host = (headerList.get("x-forwarded-host") || headerList.get("host") || "").split(",")[0].trim();
    if (!host) return "http://127.0.0.1:8030";
    const forwarded = (headerList.get("x-forwarded-proto") || "").split(",")[0].trim();
    const local = host.startsWith("localhost") || host.startsWith("127.");
    return `${forwarded || (local ? "http" : "https")}://${host}`;
  } catch {
    return "http://127.0.0.1:8030";
  }
}
