import { NextResponse } from "next/server";
import fs from "fs/promises";

import { creditsFor } from "@/lib/credits";
import { corsHeaders, deviceId, json } from "@/lib/http";
import { getJob, updateJob } from "@/lib/jobs";
import { outputUrl, publicError, readPrediction, saveVideo, videoFile } from "@/lib/video";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ID_PATTERN = /^[A-Za-z0-9_-]{8,80}$/;

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const owner = deviceId(new URL(request.url).searchParams.get("deviceId"));
  if (!ID_PATTERN.test(id) || !owner) return json({ error: "Clip not found." }, 404);

  const job = await getJob(id);
  if (!job || job.deviceId !== owner) return json({ error: "Clip not found." }, 404);

  const credits = await creditsFor(owner);
  if (job.status === "succeeded") {
    return json({ id, status: "succeeded", mediaPath: `/media/${id}`, remaining: credits.remaining });
  }
  if (job.status === "failed") {
    return json({
      id,
      status: "failed",
      error: job.error || "Video generation failed.",
      remaining: credits.remaining,
    });
  }

  try {
    await fs.access(videoFile(id));
    await updateJob(id, { status: "succeeded" });
    return json({ id, status: "succeeded", mediaPath: `/media/${id}`, remaining: credits.remaining });
  } catch {
    // The file is not on disk yet.
  }

  try {
    const prediction = await readPrediction(id);
    if (prediction.status === "succeeded") {
      const remote = outputUrl(prediction.output);
      if (!remote) throw new Error("Replicate finished without a video URL.");
      await saveVideo(id, remote);
      await updateJob(id, { status: "succeeded" });
      return json({ id, status: "succeeded", mediaPath: `/media/${id}`, remaining: credits.remaining });
    }
    if (prediction.status === "failed" || prediction.status === "canceled" || prediction.status === "cancelled") {
      const error = publicError(prediction.error || "Replicate did not finish the clip.");
      await updateJob(id, { status: "failed", error });
      return json({ id, status: "failed", error, remaining: credits.remaining });
    }
    const age = Date.now() - Date.parse(job.createdAt);
    if (Number.isFinite(age) && age > 8 * 60 * 1000) {
      const error = "Replicate took too long. Try again in a moment.";
      await updateJob(id, { status: "failed", error });
      return json({ id, status: "failed", error, remaining: credits.remaining });
    }
    return json({ id, status: "processing", remaining: credits.remaining });
  } catch (error) {
    return json({ id, status: "processing", detail: publicError(error), remaining: credits.remaining });
  }
}
