const TOKEN = process.env.EXPO_PUBLIC_REPLICATE_API_TOKEN?.trim() || "";
const MODEL = process.env.EXPO_PUBLIC_VIDEO_MODEL?.trim() || "prunaai/p-video";

export type ClipPrediction = {
  id: string;
  status: string;
  output?: unknown;
  error?: unknown;
};

const SEXUAL = /\b(porn|porno|hentai|nsfw|xxx|erotic|nude|nudes|sex tape|blowjob|handjob)\b/i;
const MINOR = /\b(child|children|minor|underage|preteen|loli|lolita|toddler|infant|baby)\b/i;
const MINOR_CONTEXT = /\b(sex|nude|naked|porn|lingerie|underwear|bath|shower|bedroom)\b/i;
const SELF_HARM = /\b(suicide|kill myself|killing myself|self[-\s]?harm)\b/i;
const VIOLENCE = /\b(beheading|dismember(?:ment|ed)?|snuff film|torture)\b/i;
const HATE = /\b(white power|heil hitler)\b/i;

export function moderationError(prompt: string): string | null {
  if (SEXUAL.test(prompt)) return "This generator does not create sexual or nude content.";
  if (MINOR.test(prompt) && MINOR_CONTEXT.test(prompt)) return "That request is not allowed.";
  if (SELF_HARM.test(prompt)) return "This generator does not create content about self-harm.";
  if (VIOLENCE.test(prompt)) return "This generator does not create graphic or violent content.";
  if (HATE.test(prompt)) return "That request is not allowed.";
  return null;
}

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
  if (body && typeof body === "object" && "detail" in body && typeof (body as { detail?: unknown }).detail === "string") {
    return (body as { detail: string }).detail;
  }
  if (body && typeof body === "object" && "error" in body && typeof (body as { error?: unknown }).error === "string") {
    return (body as { error: string }).error;
  }
  return fallback;
}

async function replicate(path: string, init?: RequestInit): Promise<ClipPrediction> {
  const response = await fetch(`https://api.replicate.com${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
    },
  });
  const body = (await response.json().catch(() => ({}))) as ClipPrediction;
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
