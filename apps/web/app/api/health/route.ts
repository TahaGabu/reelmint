import { NextResponse } from "next/server";

import { corsHeaders, json } from "@/lib/http";
import { dailyLimit, replicateToken, videoModel } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export function GET() {
  return json({
    ok: true,
    replicate: Boolean(replicateToken()),
    model: videoModel(),
    dailyLimit: dailyLimit(),
    clipSeconds: 5,
  });
}
