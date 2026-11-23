import { NextResponse } from "next/server";

import { creditsFor } from "@/lib/credits";
import { corsHeaders, deviceId, json } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function GET(request: Request) {
  const id = deviceId(new URL(request.url).searchParams.get("deviceId"));
  if (!id) return json({ error: "Missing device id." }, 400);
  return json(await creditsFor(id));
}
