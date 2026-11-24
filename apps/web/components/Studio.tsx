"use client";

import { useEffect, useRef, useState } from "react";

import { moderationError } from "@/lib/moderation";
import { PRESETS, type AspectRatio } from "@/lib/presets";
import {
  clipsRemaining,
  DAILY_LIMIT,
  outputUrl,
  readClip,
  replicateReady,
  returnClip,
  startClip,
  takeClip,
} from "@/lib/replicate-browser";

const ASPECTS: AspectRatio[] = ["9:16", "1:1", "16:9"];

export function Studio({
  initialPrompt,
  initialAspect = "9:16",
}: {
  initialPrompt: string;
  initialAspect?: AspectRatio;
}) {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [aspect, setAspect] = useState<AspectRatio>(initialAspect);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [limit, setLimit] = useState(3);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("A clip is one 5-second shot from prunaai/p-video.");
  const [error, setError] = useState("");
  const [mediaPath, setMediaPath] = useState("");
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    setRemaining(clipsRemaining());
    setLimit(DAILY_LIMIT);
    return () => {
      mounted.current = false;
    };
  }, []);

  async function poll(id: string) {
    for (let attempt = 0; attempt < 90; attempt += 1) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      if (!mounted.current) return;
      const body = await readClip(id);
      if (!mounted.current) return;
      if (body.status === "succeeded") {
        const url = outputUrl(body.output);
        if (!url) throw new Error("Replicate finished without a video file.");
        setMediaPath(url);
        setStatus("Your clip is ready.");
        setBusy(false);
        return;
      }
      if (body.status === "failed" || body.status === "canceled") {
        throw new Error(typeof body.error === "string" ? body.error : "Video generation failed.");
      }
      setStatus("This page is waiting on Replicate.");
    }
    throw new Error("The render took too long. Check again in a minute.");
  }

  async function onGenerate() {
    setError("");
    setMediaPath("");
    const text = prompt.trim();
    if (text.length < 3) {
      setError("Enter a prompt of at least 3 characters.");
      return;
    }
    const blocked = moderationError(text);
    if (blocked) {
      setError(blocked);
      return;
    }
    if (!replicateReady()) {
      setError("Add NEXT_PUBLIC_REPLICATE_API_TOKEN to apps/web/.env.local, then restart the site.");
      return;
    }
    if (clipsRemaining() <= 0) {
      setRemaining(0);
      setError("Today's free clips are used up. The allowance resets tomorrow.");
      return;
    }
    setBusy(true);
    setRemaining(takeClip());
    setStatus("This page is sending the shot to Replicate.");
    try {
      const prediction = await startClip(text, aspect);
      setStatus("Replicate accepted the clip.");
      await poll(prediction.id);
    } catch (cause) {
      setRemaining(returnClip());
      setError(cause instanceof Error ? cause.message : "Could not reach Replicate.");
      setStatus("Nothing was rendered.");
      setBusy(false);
    }
  }

  const frameClass =
    aspect === "16:9" ? "aspect-video" : aspect === "1:1" ? "aspect-square" : "aspect-[9/16]";

  return (
    <div className="studio-stage">
      <section className="slate-card">
        <label htmlFor="prompt" className="text-sm tracking-wide text-[#f6f1e7]">
          The shot
        </label>
        <textarea
          id="prompt"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          maxLength={1000}
          rows={6}
          placeholder="Describe one 5-second shot."
          className="prompt-field"
        />
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Prompt presets">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="chip"
              onClick={() => {
                setPrompt(preset.prompt);
                setAspect(preset.aspect);
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Frame shape">
          {ASPECTS.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={aspect === option}
              className="aspect-pill"
              onClick={() => setAspect(option)}
            >
              {option}
            </button>
          ))}
        </div>
        <p className="mt-4 text-sm text-[#b7c3c8]">
          {remaining === null ? "Checking free clips." : `${remaining} of ${limit} free clips left today.`}
        </p>
        <button type="button" onClick={onGenerate} disabled={busy || remaining === 0} className="mint-btn">
          {busy ? "Developing the shot" : "Develop this shot"}
        </button>
        <p role="status" className="mt-3 text-sm text-[#f6f1e7]">
          {status}
        </p>
        {error ? (
          <p role="alert" className="mt-2 text-sm text-[#ffb4a2]">
            {error}
          </p>
        ) : null}
      </section>

      <section className={`gate-card ${busy ? "is-live" : ""} ${mediaPath ? "is-ready" : ""}`}>
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#f0b429]">The gate</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight">{mediaPath ? "The shot is developed" : busy ? "Light is moving" : "Waiting for a prompt"}</h2>
        {mediaPath ? (
          <>
            <div className="gate-frame">
              <video className={`gate-video ${frameClass}`} controls playsInline src={mediaPath} />
            </div>
            <a className="download-link" href={mediaPath} download>
              Take the MP4
            </a>
          </>
        ) : (
          <div className="gate-frame">
            <div className="empty-stage">
              <div className="stage-iris" aria-hidden="true" />
              {busy ? <div className="gate-scan" aria-hidden="true" /> : null}
            </div>
            <p className="px-4 pb-4 text-center text-sm leading-6 text-[#b7c3c8]">
              {busy
                ? "The gate is exposing a 5-second frame. Stay on this page."
                : "When the shot is ready, it plays from Replicate. This page sends the request itself."}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
