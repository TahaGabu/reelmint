"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Icon } from "@/components/Icon";
import { ReportDialog } from "@/components/ReportDialog";
import { WatchAd } from "@/components/WatchAd";
import { canGenerate, creditLabel, grantCredit, MAX_CREDITS, readWallet, refundCredit, spendCredit, type Spend, type Wallet } from "@/lib/credits-browser";
import { clipSrc, deleteClip, saveClip, type SavedClip } from "@/lib/library-browser";
import { moderationError } from "@/lib/moderation";
import { PRESETS, type AspectRatio } from "@/lib/presets";
import { cancelClip, outputUrl, readClip, replicateReady, startClip } from "@/lib/replicate-browser";

const ASPECTS: { id: AspectRatio; label: string }[] = [
  { id: "9:16", label: "Reel" },
  { id: "1:1", label: "Square" },
  { id: "16:9", label: "Wide" },
];

const TINTS: Record<string, string> = {
  motivational: "linear-gradient(135deg,#f0b429,#a3471f)",
  anime: "linear-gradient(135deg,#ff7eb6,#4b2bd6)",
  devotional: "linear-gradient(135deg,#ffb347,#7a2e0e)",
  product: "linear-gradient(135deg,#7ef0d8,#145a64)",
  facts: "linear-gradient(135deg,#6fb7ff,#1b2c7a)",
  hindi: "linear-gradient(135deg,#ffcf7e,#5c3a14)",
  status: "linear-gradient(135deg,#ffd166,#3b1d06)",
};

const MAX_PROMPT = 600;
const EXPECTED_SECONDS = 60;

type Phase = { name: "compose" } | { name: "rendering"; id: string | null; startedAt: number } | { name: "done"; clip: SavedClip; src: string };

function stageFor(seconds: number) {
  if (seconds < 6) return "Sending your shot";
  if (seconds < 20) return "Composing the frame";
  if (seconds < 40) return "Rendering motion";
  if (seconds < 55) return "Adding sound";
  return "Finishing up";
}

function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function Studio({ initialPrompt, initialAspect = "9:16" }: { initialPrompt: string; initialAspect?: AspectRatio }) {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [aspect, setAspect] = useState<AspectRatio>(initialAspect);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [phase, setPhase] = useState<Phase>({ name: "compose" });
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState("");
  const [reporting, setReporting] = useState(false);
  const [shared, setShared] = useState(false);
  const [adOpen, setAdOpen] = useState(false);
  const cancelled = useRef(false);
  const reported = useRef(false);
  const spent = useRef<Spend | null>(null);
  const rewarded = useRef(false);

  useEffect(() => {
    setWallet(readWallet());
  }, []);

  useEffect(() => {
    if (phase.name !== "rendering") return;
    const timer = setInterval(() => setElapsed(Math.round((Date.now() - phase.startedAt) / 1000)), 500);
    return () => clearInterval(timer);
  }, [phase]);

  const text = prompt.trim();
  const needsCredit = wallet !== null && !canGenerate(wallet);
  const full = (wallet?.credits ?? 0) >= MAX_CREDITS;
  const progress = phase.name === "rendering" ? Math.min(0.92, 1 - Math.exp(-elapsed / (EXPECTED_SECONDS * 0.55))) : 0;

  function giveBack() {
    if (!spent.current) return;
    setWallet(refundCredit(spent.current));
    spent.current = null;
  }

  async function generate() {
    setError("");
    if (text.length < 3) return setError("Describe your shot in a few more words.");
    const blocked = moderationError(text);
    if (blocked) return setError(blocked);
    if (!replicateReady()) return setError("The video model is not configured on this site yet.");
    const payment = spendCredit();
    if (!payment) {
      setWallet(readWallet());
      return;
    }
    spent.current = payment.spent;
    setWallet(payment.wallet);

    cancelled.current = false;
    setElapsed(0);
    setPhase({ name: "rendering", id: null, startedAt: Date.now() });
    try {
      const prediction = await startClip(text, aspect);
      setPhase((current) => (current.name === "rendering" ? { ...current, id: prediction.id } : current));
      for (let attempt = 0; attempt < 120; attempt += 1) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        if (cancelled.current) return;
        const job = await readClip(prediction.id);
        if (job.status === "succeeded") {
          const url = outputUrl(job.output);
          if (!url) throw new Error("The model finished without a video. Your credit was returned.");
          const clip = await saveClip(prediction.id, text, aspect, url);
          if (cancelled.current) return;
          spent.current = null;
          setPhase({ name: "done", clip, src: clipSrc(clip) });
          return;
        }
        if (job.status === "failed" || job.status === "canceled") {
          throw new Error("The model could not make this clip. Try rewording the prompt. Your credit was returned.");
        }
      }
      throw new Error("This is taking longer than usual. Your credit was returned.");
    } catch (cause) {
      if (cancelled.current) return;
      giveBack();
      setError(cause instanceof Error ? cause.message : "Could not reach the video model. Check your connection.");
      setPhase({ name: "compose" });
    }
  }

  async function cancel() {
    cancelled.current = true;
    if (phase.name === "rendering" && phase.id) await cancelClip(phase.id);
    giveBack();
    setPhase({ name: "compose" });
  }

  async function share(clip: SavedClip) {
    try {
      if (clip.blob && navigator.canShare?.({ files: [new File([clip.blob], "ai-video.mp4", { type: "video/mp4" })] })) {
        await navigator.share({ files: [new File([clip.blob], "ai-video.mp4", { type: "video/mp4" })], title: "AI Video Generator clip" });
        return;
      }
      await navigator.clipboard.writeText(clip.sourceUrl);
      setShared(true);
      setTimeout(() => setShared(false), 2200);
    } catch {
      /* the person closed the share sheet */
    }
  }

  const frame = (value: AspectRatio) => (value === "16:9" ? "aspect-video" : value === "1:1" ? "aspect-square" : "aspect-[9/16]");

  return (
    <div className="studio">
      <section className="panel composer" aria-labelledby="composer-title">
        <div className="panel-head">
          <h2 id="composer-title">Describe your shot</h2>
          <span className="credit-pill" title="Credits on this device">
            <Icon name="flash" size={14} />
            {creditLabel(wallet)}
          </span>
        </div>

        <div className="prompt-box">
          <label htmlFor="prompt" className="sr-only">
            Prompt
          </label>
          <textarea
            id="prompt"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value.slice(0, MAX_PROMPT))}
            rows={5}
            placeholder="A lighthouse on a cliff at golden hour, waves crashing, slow drone push-in…"
            disabled={phase.name === "rendering"}
          />
          <div className="prompt-foot">
            <span>
              {prompt.length}/{MAX_PROMPT}
            </span>
            {prompt ? (
              <button type="button" onClick={() => setPrompt("")} disabled={phase.name === "rendering"}>
                Clear
              </button>
            ) : null}
          </div>
        </div>

        <p className="eyebrow mt-6">Start from a template</p>
        <div className="templates" role="group" aria-label="Templates">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`template ${prompt === preset.prompt ? "on" : ""}`}
              style={{ background: TINTS[preset.id] }}
              onClick={() => {
                setPrompt(preset.prompt);
                setAspect(preset.aspect);
              }}
              disabled={phase.name === "rendering"}
            >
              <Icon name="play" size={14} />
              <span>{preset.label}</span>
            </button>
          ))}
        </div>

        <p className="eyebrow mt-6">Frame</p>
        <div className="segment" role="radiogroup" aria-label="Frame shape">
          {ASPECTS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={aspect === item.id}
              onClick={() => setAspect(item.id)}
              disabled={phase.name === "rendering"}
            >
              <span className={`ratio ratio-${item.id.replace(":", "-")}`} aria-hidden="true" />
              <strong>{item.label}</strong>
              <small>{item.id}</small>
            </button>
          ))}
        </div>

        {error ? (
          <p role="alert" className="notice notice-error">
            <Icon name="alert" />
            {error}
          </p>
        ) : null}
        {needsCredit ? (
          <p className="notice notice-limit">
            <Icon name="play" />
            Your free clip has been used. Watch a short ad to earn 1 credit. Watch again any time to save more.
          </p>
        ) : null}

        <button type="button" className="btn btn-primary btn-lg mt-6 w-full" onClick={generate} disabled={phase.name === "rendering" || needsCredit || adOpen || text.length < 3}>
          <Icon name="sparkles" />
          {phase.name === "rendering" ? "Generating…" : "Generate video"}
        </button>
        <button type="button" className="btn btn-secondary btn-lg mt-3 w-full" onClick={() => setAdOpen(true)} disabled={phase.name === "rendering" || adOpen || full}>
          <Icon name="play" />
          {full ? "Credit balance is full" : "Watch an ad · +1 credit"}
        </button>
        <p className="fine">Your first clip is free. After that, each clip costs 1 credit. Close the ad early and nothing is added.</p>
        <p className="fine">
          Videos are AI-generated. By generating you agree to our <Link href="/content-guidelines">content guidelines</Link> and <Link href="/terms">terms</Link>.
        </p>
      </section>

      <section className="panel preview" aria-live="polite" aria-label="Preview">
        {phase.name === "rendering" ? (
          <div className="rendering">
            <div className="iris iris-live" aria-hidden="true" />
            <p className="eyebrow">Generating</p>
            <h3>{stageFor(elapsed)}</h3>
            <p className="muted">{clock(elapsed)} elapsed · usually about 1 minute</p>
            <div className="track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
              <span style={{ width: `${progress * 100}%` }} />
            </div>
            <blockquote>“{text}”</blockquote>
            <button type="button" className="btn btn-secondary" onClick={cancel}>
              <Icon name="close" />
              Cancel
            </button>
          </div>
        ) : phase.name === "done" ? (
          <div className="result">
            <div className={`player ${frame(phase.clip.aspect)}`}>
              <video src={phase.src} controls autoPlay loop playsInline />
              <span className="ai-badge">
                <Icon name="sparkles" size={12} />
                AI-generated
              </span>
            </div>
            <div className="result-actions">
              <a className="btn btn-primary" href={phase.src} download={`ai-video-${phase.clip.id}.mp4`}>
                <Icon name="download" />
                Download
              </a>
              <button type="button" className="btn btn-secondary" onClick={() => share(phase.clip)}>
                <Icon name="share" />
                {shared ? "Link copied" : "Share"}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setReporting(true)}>
                <Icon name="flag" />
                Report
              </button>
            </div>
            <div className="result-foot">
              <Link href="/library">
                <Icon name="library" size={16} />
                Saved to your library
              </Link>
              <button type="button" onClick={() => setPhase({ name: "compose" })}>
                <Icon name="plus" size={16} />
                New clip
              </button>
            </div>
          </div>
        ) : (
          <div className="idle">
            <div className="iris" aria-hidden="true" />
            <h3>Your clip appears here</h3>
            <p className="muted">5 seconds · 1080p · with sound. Clips are saved to your library on this device.</p>
            <ol className="steps">
              <li>
                <span>1</span>Describe the subject, place, light, and camera move
              </li>
              <li>
                <span>2</span>Pick a frame for Reels, posts, or YouTube
              </li>
              <li>
                <span>3</span>Generate, then download or share
              </li>
            </ol>
          </div>
        )}
      </section>
      <WatchAd
        open={adOpen}
        onClose={() => {
          setAdOpen(false);
          if (!rewarded.current) setError("The ad closed early, so no credit was added. Watch it to the end to earn 1 credit.");
          rewarded.current = false;
        }}
        onReward={() => {
          if (rewarded.current) return;
          rewarded.current = true;
          setWallet(grantCredit());
          setError("");
        }}
      />
      {phase.name === "done" ? (
        <ReportDialog
          open={reporting}
          onClose={() => {
            setReporting(false);
            if (reported.current) {
              reported.current = false;
              setPhase({ name: "compose" });
            }
          }}
          kind="clip"
          clipId={phase.clip.id}
          prompt={phase.clip.prompt}
          onSent={() => {
            reported.current = true;
            deleteClip(phase.clip.id);
          }}
        />
      ) : null}
    </div>
  );
}
