import { NextResponse } from "next/server";
import { readFile, stat } from "fs/promises";

import { corsHeaders } from "@/lib/http";
import { videoFile } from "@/lib/video";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[A-Za-z0-9_-]{8,80}$/.test(id)) {
    return new NextResponse("Not found", { status: 404, headers: corsHeaders });
  }
  try {
    const file = videoFile(id);
    const info = await stat(file);
    const data = await readFile(file);
    return new NextResponse(new Uint8Array(data), {
      headers: {
        ...corsHeaders,
        "Content-Type": "video/mp4",
        "Content-Length": String(info.size),
        "Cache-Control": "private, max-age=86400",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404, headers: corsHeaders });
  }
}
