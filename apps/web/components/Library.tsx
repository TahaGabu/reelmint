"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Icon } from "@/components/Icon";
import { ReportDialog } from "@/components/ReportDialog";
import { clipSrc, deleteAllClips, deleteClip, listClips, type SavedClip } from "@/lib/library-browser";

type Item = SavedClip & { src: string };

export function Library() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [open, setOpen] = useState<Item | null>(null);
  const [reporting, setReporting] = useState(false);

  async function load() {
    const clips = await listClips().catch(() => []);
    setItems((previous) => {
      previous?.forEach((item) => item.src.startsWith("blob:") && URL.revokeObjectURL(item.src));
      return clips.map((clip) => ({ ...clip, src: clipSrc(clip) }));
    });
  }

  useEffect(() => {
    load();
  }, []);

  async function remove(item: Item) {
    if (!window.confirm("Delete this clip from this device? This cannot be undone.")) return;
    await deleteClip(item.id);
    setOpen(null);
    load();
  }

  async function removeAll() {
    if (!window.confirm("Delete every clip in your library from this device? This cannot be undone.")) return;
    await deleteAllClips();
    setOpen(null);
    load();
  }

  if (items === null) return <div className="panel library-empty muted">Loading your library…</div>;

  return (
    <>
      <div className="library-head">
        <p className="muted">{items.length === 1 ? "1 clip" : `${items.length} clips`} saved in this browser</p>
        {items.length ? (
          <button type="button" className="btn btn-danger btn-sm" onClick={removeAll}>
            <Icon name="trash" size={16} />
            Delete all
          </button>
        ) : null}
      </div>

      {items.length === 0 ? (
        <div className="panel library-empty">
          <div className="iris" aria-hidden="true" />
          <h2>No clips yet</h2>
          <p className="muted">Every video you generate is saved here, in this browser, so you can watch, download, and share it later.</p>
          <Link href="/" className="btn btn-primary">
            <Icon name="plus" />
            Create your first clip
          </Link>
        </div>
      ) : (
        <ul className="library-grid">
          {items.map((item) => (
            <li key={item.id}>
              <button type="button" className="clip-tile" onClick={() => setOpen(item)} aria-label={`Open clip: ${item.prompt}`}>
                <video src={item.src} muted playsInline preload="metadata" />
                <span className="tile-play">
                  <Icon name="play" size={14} />
                </span>
              </button>
              <p className="tile-prompt">{item.prompt}</p>
              <p className="tile-date">{new Date(item.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</p>
            </li>
          ))}
        </ul>
      )}

      {open ? (
        <div className="viewer" role="dialog" aria-modal="true" aria-label="Clip" onClick={(event) => event.target === event.currentTarget && setOpen(null)}>
          <div className="viewer-card">
            <div className="sheet-head">
              <h2>Clip</h2>
              <button type="button" className="icon-btn" onClick={() => setOpen(null)} aria-label="Close">
                <Icon name="close" />
              </button>
            </div>
            <div className="player viewer-player">
              <video src={open.src} controls autoPlay loop playsInline />
              <span className="ai-badge">
                <Icon name="sparkles" size={12} />
                AI-generated
              </span>
            </div>
            <p className="tile-date mt-4">
              {new Date(open.createdAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })} · {open.aspect}
            </p>
            <p className="mt-1">{open.prompt}</p>
            <div className="result-actions">
              <a className="btn btn-primary" href={open.src} download={`reelmint-${open.id}.mp4`}>
                <Icon name="download" />
                Download
              </a>
              <button type="button" className="btn btn-secondary" onClick={() => setReporting(true)}>
                <Icon name="flag" />
                Report
              </button>
              <button type="button" className="btn btn-danger" onClick={() => remove(open)}>
                <Icon name="trash" />
                Delete
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <ReportDialog
        open={reporting}
        onClose={() => setReporting(false)}
        kind="clip"
        clipId={open?.id}
        prompt={open?.prompt}
        onSent={async () => {
          if (open) await deleteClip(open.id);
          setOpen(null);
          load();
        }}
      />
    </>
  );
}
