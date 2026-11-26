import { spawn, execFile } from "child_process";
import fs from "fs/promises";
import path from "path";
import { promisify } from "util";

import Replicate from "replicate";

import { dataPath, replicateToken, videoModel } from "@/lib/store";
import type { AspectRatio } from "@/lib/presets";

const execFileAsync = promisify(execFile);

type Prediction = {
  id: string;
  status: string;
  output?: unknown;
  error?: unknown;
};

function client(): Replicate {
  return new Replicate({ auth: replicateToken() });
}

export async function startVideo(prompt: string, aspect: AspectRatio): Promise<Prediction> {
  const resolution = process.env.VIDEO_RESOLUTION === "720p" ? "720p" : "1080p";
  return client().predictions.create({
    model: videoModel(),
    input: {
      prompt,
      duration: 5,
      aspect_ratio: aspect,
      resolution,
      fps: 24,
      draft: false,
      prompt_upsampling: true,
      disable_safety_filter: false,
      save_audio: true,
    },
  }) as Promise<Prediction>;
}

export async function readPrediction(id: string): Promise<Prediction> {
  return client().predictions.get(id) as Promise<Prediction>;
}

export function outputUrl(output: unknown): string | null {
  if (!output) return null;
  if (typeof output === "string") return output;
  if (Array.isArray(output)) return outputUrl(output[0]);
  if (typeof output === "object" && "url" in output) {
    const url = (output as { url?: unknown }).url;
    if (typeof url === "string") return url;
    if (typeof url === "function") {
      const value = url.call(output);
      return typeof value === "string" ? value : null;
    }
  }
  return null;
}

async function ffmpegBin(): Promise<string | null> {
  const configured = process.env.FFMPEG_PATH?.trim();
  if (configured) {
    try {
      await fs.access(configured);
      return configured;
    } catch {
      return null;
    }
  }
  const finder = process.platform === "win32" ? "where" : "which";
  try {
    const { stdout } = await execFileAsync(finder, ["ffmpeg"], { windowsHide: true });
    return stdout.split(/\r?\n/).map((line) => line.trim()).find(Boolean) || null;
  } catch {
    return null;
  }
}

function fontFile(): string | null {
  const windowsFont = path.join(process.env.WINDIR || "C:\\Windows", "Fonts", "arial.ttf");
  const linuxFont = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf";
  const candidate = process.platform === "win32" ? windowsFont : linuxFont;
  return candidate;
}

function runFfmpeg(bin: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, { windowsHide: true });
    let stderr = "";
    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(stderr.slice(-400) || `ffmpeg exited ${code}`));
    });
  });
}

async function watermark(source: string, dest: string): Promise<boolean> {
  if (process.env.WATERMARK === "0") return false;
  const bin = await ffmpegBin();
  const font = fontFile();
  if (!bin || !font) return false;
  try {
    await fs.access(font);
  } catch {
    return false;
  }
  const escapedFont = font.replace(/\\/g, "/").replace(/:/g, "\\:");
  const filter = `drawtext=fontfile='${escapedFont}':text='AI Video Generator':fontsize=32:fontcolor=white:borderw=2:bordercolor=black@0.75:x=w-tw-28:y=h-th-40`;
  try {
    await runFfmpeg(bin, ["-y", "-i", source, "-vf", filter, "-c:a", "copy", "-movflags", "+faststart", dest]);
    return true;
  } catch {
    return false;
  }
}

export async function saveVideo(id: string, remoteUrl: string): Promise<void> {
  const folder = dataPath("videos");
  await fs.mkdir(folder, { recursive: true });
  const source = path.join(folder, `${id}.source.mp4`);
  const finalPath = path.join(folder, `${id}.mp4`);
  const response = await fetch(remoteUrl);
  if (!response.ok) throw new Error(`Could not download the rendered video (${response.status}).`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length < 1000) throw new Error("Replicate returned an empty video file.");
  await fs.writeFile(source, bytes);
  const stamped = await watermark(source, finalPath);
  if (!stamped) await fs.rename(source, finalPath);
  else await fs.unlink(source).catch(() => undefined);
}

export function videoFile(id: string): string {
  return dataPath("videos", `${id}.mp4`);
}

export function publicError(error: unknown): string {
  let text = "Video generation failed.";
  if (error instanceof Error) text = error.message;
  else if (typeof error === "string") text = error;
  else if (error && typeof error === "object") text = JSON.stringify(error);
  return text.replace(/r8_[A-Za-z0-9]+/g, "[token]").slice(0, 300);
}
