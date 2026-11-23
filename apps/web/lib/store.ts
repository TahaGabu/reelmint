import fs from "fs/promises";
import path from "path";

const root = path.join(process.cwd(), "data");

let chain: Promise<unknown> = Promise.resolve();

export function exclusive<T>(task: () => Promise<T>): Promise<T> {
  const run = chain.then(task, task);
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function dataPath(...parts: string[]): string {
  return path.join(root, ...parts);
}

export async function readJson<T>(name: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(dataPath(name), "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function writeJson(name: string, value: unknown): Promise<void> {
  await fs.mkdir(root, { recursive: true });
  const dest = dataPath(name);
  const temp = `${dest}.tmp`;
  await fs.writeFile(temp, JSON.stringify(value, null, 2));
  await fs.rename(temp, dest);
}

export function utcDay(): string {
  return new Date().toISOString().slice(0, 10);
}

export function dailyLimit(): number {
  const parsed = Number(process.env.DAILY_CLIP_LIMIT ?? 3);
  if (!Number.isFinite(parsed)) return 3;
  return Math.min(50, Math.max(1, Math.floor(parsed)));
}

export function videoModel(): string {
  return process.env.VIDEO_MODEL?.trim() || "prunaai/p-video";
}

export function replicateToken(): string {
  return process.env.REPLICATE_API_TOKEN?.trim() || "";
}
