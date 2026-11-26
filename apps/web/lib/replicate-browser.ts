const TOKEN = process.env.NEXT_PUBLIC_REPLICATE_API_TOKEN?.trim() || "";
const MODEL = process.env.NEXT_PUBLIC_VIDEO_MODEL?.trim() || "prunaai/p-video";

export type ClipPrediction = {
  id: string;
  status: string;
  output?: unknown;
  error?: unknown;
};

export function replicateReady(): boolean {
  return TOKEN.length > 0;
}

export function outputUrl(output: unknown): string | null {
  if (!output) return null;
  if (typeof output === "string") return output;
  if (Array.isArray(output)) return outputUrl(output[0]);
  if (typeof output === "object" && output && "url" in output) {
    const url = (output as { url?: unknown }).url;
    if (typeof url === "string") return url;
  }
  return null;
}

function detail(body: unknown, fallback: string): string {
  if (body && typeof body === "object" && "detail" in body && typeof body.detail === "string") return body.detail;
  if (body && typeof body === "object" && "error" in body && typeof body.error === "string") return body.error;
  return fallback;
}

async function replicate(path: string, init?: RequestInit): Promise<ClipPrediction> {
  const response = await fetch(`/replicate${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
    },
  });
  const body = (await response.json().catch(() => ({}))) as ClipPrediction & { detail?: string };
  if (!response.ok) throw new Error(detail(body, "Replicate refused the shot."));
  return body;
}

export async function startClip(prompt: string, aspect: string): Promise<ClipPrediction> {
  return replicate(`/v1/models/${MODEL}/predictions`, {
    method: "POST",
    body: JSON.stringify({
      input: {
        prompt,
        duration: 5,
        aspect_ratio: aspect,
        resolution: "1080p",
        fps: 24,
        draft: false,
        prompt_upsampling: true,
        disable_safety_filter: false,
        save_audio: true,
      },
    }),
  });
}

export async function readClip(id: string): Promise<ClipPrediction> {
  return replicate(`/v1/predictions/${id}`);
}

export async function cancelClip(id: string): Promise<void> {
  await replicate(`/v1/predictions/${id}/cancel`, { method: "POST" }).catch(() => undefined);
}
