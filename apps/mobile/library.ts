import AsyncStorage from "@react-native-async-storage/async-storage";
import { Directory, File, Paths } from "expo-file-system";

import type { AspectId } from "./theme";

const LIBRARY_KEY = "reelmint-library";

export type SavedClip = {
  id: string;
  prompt: string;
  aspect: AspectId;
  createdAt: string;
  uri: string;
  sourceUrl: string;
};

function clipsDir(): Directory {
  const dir = new Directory(Paths.document, "clips");
  if (!dir.exists) dir.create();
  return dir;
}

export async function listClips(): Promise<SavedClip[]> {
  try {
    const parsed = JSON.parse((await AsyncStorage.getItem(LIBRARY_KEY)) || "[]") as SavedClip[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeClips(clips: SavedClip[]): Promise<void> {
  await AsyncStorage.setItem(LIBRARY_KEY, JSON.stringify(clips));
}

export async function saveClip(id: string, prompt: string, aspect: AspectId, sourceUrl: string): Promise<SavedClip> {
  let uri = sourceUrl;
  try {
    const file = await File.downloadFileAsync(sourceUrl, new File(clipsDir(), `${id}.mp4`), { idempotent: true });
    uri = file.uri;
  } catch {
    /* keep the remote link; Replicate serves it for about an hour */
  }
  const clip: SavedClip = { id, prompt, aspect, createdAt: new Date().toISOString(), uri, sourceUrl };
  const clips = await listClips();
  await writeClips([clip, ...clips.filter((item) => item.id !== id)]);
  return clip;
}

function removeFile(uri: string) {
  if (!uri.startsWith("file:")) return;
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    /* already gone */
  }
}

export async function deleteClip(id: string): Promise<SavedClip[]> {
  const clips = await listClips();
  clips.filter((item) => item.id === id).forEach((item) => removeFile(item.uri));
  const next = clips.filter((item) => item.id !== id);
  await writeClips(next);
  return next;
}

export async function deleteAllClips(): Promise<void> {
  const clips = await listClips();
  clips.forEach((item) => removeFile(item.uri));
  await writeClips([]);
}
