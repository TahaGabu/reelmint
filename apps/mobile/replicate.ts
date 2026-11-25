import AsyncStorage from "@react-native-async-storage/async-storage";

const TOKEN = process.env.EXPO_PUBLIC_REPLICATE_API_TOKEN?.trim() || "";
const MODEL = process.env.EXPO_PUBLIC_VIDEO_MODEL?.trim() || "prunaai/p-video";
const CREDIT_KEY = "reelmint-daily-clips";

export const DAILY_LIMIT = 3;

export type ClipPrediction = {
  id: string;
  status: string;
  output?: unknown;
  error?: unknown;
};

type CreditBook = { day: string; used: number };

const SEXUAL = /\b(porn|porno|hentai|nsfw|xxx|erotic|nude|nudes|sex tape|blowjob|handjob)\b/i;
const MINOR = /\b(child|children|minor|underage|preteen|loli|lolita|toddler|infant|baby)\b/i;
const MINOR_CONTEXT = /\b(sex|nude|naked|porn|lingerie|underwear|bath|shower|bedroom)\b/i;

export function moderationError(prompt: string): string | null {
  if (SEXUAL.test(prompt)) return "This generator does not create sexual or nude content.";
  if (MINOR.test(prompt) && MINOR_CONTEXT.test(prompt)) return "That request is not allowed.";
  return null;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

async function readBook(): Promise<CreditBook> {
  try {
    const parsed = JSON.parse((await AsyncStorage.getItem(CREDIT_KEY)) || "") as CreditBook;
    if (parsed.day === today() && Number.isFinite(parsed.used)) return parsed;
  } catch {
    /* a fresh day */
  }
  return { day: today(), used: 0 };
}

async function writeBook(book: CreditBook): Promise<void> {
  await AsyncStorage.setItem(CREDIT_KEY, JSON.stringify(book));
}

export function replicateReady(): boolean {
  return TOKEN.length > 0;
}

export async function clipsRemaining(): Promise<number> {
  const book = await readBook();
  return Math.max(0, DAILY_LIMIT - book.used);
}

export async function takeClip(): Promise<number> {
  const book = await readBook();
  if (book.used >= DAILY_LIMIT) return 0;
  book.used += 1;
  await writeBook(book);
  return DAILY_LIMIT - book.used;
}

export async function returnClip(): Promise<number> {
  const book = await readBook();
  book.used = Math.max(0, book.used - 1);
  await writeBook(book);
  return DAILY_LIMIT - book.used;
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
