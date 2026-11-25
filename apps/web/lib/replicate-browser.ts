const TOKEN = process.env.NEXT_PUBLIC_REPLICATE_API_TOKEN?.trim() || "";
const MODEL = process.env.NEXT_PUBLIC_VIDEO_MODEL?.trim() || "prunaai/p-video";
const CREDIT_KEY = "reelmint-daily-clips";

export const DAILY_LIMIT = 3;

export type ClipPrediction = {
  id: string;
  status: string;
  output?: unknown;
  error?: unknown;
};

type CreditBook = { day: string; used: number };

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function readBook(): CreditBook {
  try {
    const parsed = JSON.parse(localStorage.getItem(CREDIT_KEY) || "") as CreditBook;
    if (parsed.day === today() && Number.isFinite(parsed.used)) return parsed;
  } catch {
    /* a fresh day */
  }
  return { day: today(), used: 0 };
}

function writeBook(book: CreditBook): void {
  localStorage.setItem(CREDIT_KEY, JSON.stringify(book));
}

export function replicateReady(): boolean {
  return TOKEN.length > 0;
}

export function clipsRemaining(): number {
  return Math.max(0, DAILY_LIMIT - readBook().used);
}

export function takeClip(): number {
  const book = readBook();
  if (book.used >= DAILY_LIMIT) return 0;
  book.used += 1;
  writeBook(book);
  return DAILY_LIMIT - book.used;
}

export function returnClip(): number {
  const book = readBook();
  book.used = Math.max(0, book.used - 1);
  writeBook(book);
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
