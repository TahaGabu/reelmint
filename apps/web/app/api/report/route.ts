import { NextResponse } from "next/server";

import { corsHeaders, json } from "@/lib/http";
import { exclusive, readJson, writeJson } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type StoredReport = {
  at: string;
  kind: "clip" | "problem";
  reason: string;
  note: string;
  clipId: string | null;
  prompt: string | null;
  platform: string;
};

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return json({ error: "Send a JSON body." }, 400);

  const kind = body.kind === "clip" ? "clip" : body.kind === "problem" ? "problem" : null;
  const reason = text(body.reason, 80);
  if (!kind || !reason) return json({ error: "Choose a reason." }, 400);

  const report: StoredReport = {
    at: new Date().toISOString(),
    kind,
    reason,
    note: text(body.note, 600),
    clipId: text(body.clipId, 80) || null,
    prompt: text(body.prompt, 1000) || null,
    platform: text(body.platform, 20) || "web",
  };

  await exclusive(async () => {
    const reports = await readJson<StoredReport[]>("reports.json", []);
    reports.push(report);
    await writeJson("reports.json", reports.slice(-5000));
  });
  console.info(`[report] ${report.kind} "${report.reason}" from ${report.platform}${report.clipId ? ` clip ${report.clipId}` : ""}`);
  return json({ ok: true });
}
