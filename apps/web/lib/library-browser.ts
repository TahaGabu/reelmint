import type { AspectRatio } from "@/lib/presets";

const DB = "reelmint";
const STORE = "clips";

export type SavedClip = {
  id: string;
  prompt: string;
  aspect: AspectRatio;
  createdAt: string;
  blob: Blob | null;
  sourceUrl: string;
};

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const request = run(db.transaction(STORE, mode).objectStore(STORE));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function proxied(url: string): string {
  return url.startsWith("https://replicate.delivery/") ? url.replace("https://replicate.delivery/", "/replicate-files/") : url;
}

export async function saveClip(id: string, prompt: string, aspect: AspectRatio, sourceUrl: string): Promise<SavedClip> {
  let blob: Blob | null = null;
  try {
    const response = await fetch(proxied(sourceUrl));
    if (response.ok) blob = await response.blob();
  } catch {
    /* keep the remote link; Replicate serves it for about an hour */
  }
  const clip: SavedClip = { id, prompt, aspect, createdAt: new Date().toISOString(), blob, sourceUrl };
  await tx("readwrite", (store) => store.put(clip));
  return clip;
}

export async function listClips(): Promise<SavedClip[]> {
  const clips = await tx<SavedClip[]>("readonly", (store) => store.getAll());
  return clips.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function deleteClip(id: string): Promise<void> {
  await tx("readwrite", (store) => store.delete(id));
}

export async function deleteAllClips(): Promise<void> {
  await tx("readwrite", (store) => store.clear());
}

export function clipSrc(clip: SavedClip): string {
  return clip.blob ? URL.createObjectURL(clip.blob) : clip.sourceUrl;
}
