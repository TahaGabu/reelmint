import { NextResponse } from "next/server";

import { creditsFor, releaseClip, reserveClip } from "@/lib/credits";
import { corsHeaders, deviceId, json, promptText } from "@/lib/http";
import { saveJob } from "@/lib/jobs";
import { moderationError } from "@/lib/moderation";
import { isAspect } from "@/lib/presets";
import { replicateToken } from "@/lib/store";
import { publicError, startVideo } from "@/lib/video";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function POST(request: Request) {
  let body: { prompt?: unknown; deviceId?: unknown; aspectRatio?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ error: "Send a JSON prompt." }, 400);
  }

  const id = deviceId(body.deviceId);
  const prompt = promptText(body.prompt);
  if (!id) return json({ error: "Missing device id." }, 400);
  if (!prompt) return json({ error: "Enter a prompt between 3 and 1000 characters." }, 400);

  const blocked = moderationError(prompt);
  if (blocked) return json({ error: blocked }, 400);
  if (!replicateToken()) {
    return json(
      { error: "Add REPLICATE_API_TOKEN to apps/web/.env.local, then restart the server." },
      503,
    );
  }

  const aspect = isAspect(body.aspectRatio) ? body.aspectRatio : "9:16";
  const credit = await reserveClip(id);
  if (!credit.ok) {
    return json(
      { error: "Today's free clips are used up. The allowance resets tomorrow.", remaining: 0 },
      429,
    );
  }

  try {
    const prediction = await startVideo(prompt, aspect);
    await saveJob({
      id: prediction.id,
      deviceId: id,
      status: "processing",
      createdAt: new Date().toISOString(),
    });
    return json({ id: prediction.id, status: "processing", remaining: credit.remaining });
  } catch (error) {
    await releaseClip(id);
    const credits = await creditsFor(id);
    return json({ error: publicError(error), remaining: credits.remaining }, 502);
  }
}
