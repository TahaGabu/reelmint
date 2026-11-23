"use client";

import { useEffect, useRef, useState } from "react";

import { PRESETS, type AspectRatio } from "@/lib/presets";

const DEVICE_KEY = "reelmint-device";
const ASPECTS: AspectRatio[] = ["9:16", "1:1", "16:9"];

function localDeviceId(): string {
  const existing = localStorage.getItem(DEVICE_KEY);
  if (existing && /^[A-Za-z0-9_-]{8,64}$/.test(existing)) return existing;
  const created = crypto.randomUUID().replace(/-/g, "");
  localStorage.setItem(DEVICE_KEY, created);
  return created;
}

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
    const id = localDeviceId();
    fetch(`/api/credits?deviceId=${id}`)
      .then((response) => response.json())
      .then((body) => {
        if (!mounted.current) return;
        if (typeof body.remaining === "number") setRemaining(body.remaining);
        if (typeof body.limit === "number") setLimit(body.limit);
      })
      .catch(() => undefined);
    return () => {
      mounted.current = false;
    };
  }, []);

  async function poll(id: string, device: string) {
    for (let attempt = 0; attempt < 90; attempt += 1) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      if (!mounted.current) return;
      const response = await fetch(`/api/jobs/${id}?deviceId=${device}`);
      const body = await response.json().catch(() => ({}));
      if (!mounted.current) return;
      if (typeof body.remaining === "number") setRemaining(body.remaining);
      if (!response.ok && body.status !== "processing") {
        setError(typeof body.error === "string" ? body.error : "Video generation failed.");
        setStatus("The clip did not finish.");
        setBusy(false);
        return;
      }
      if (body.status === "succeeded" && typeof body.mediaPath === "string") {
        setMediaPath(body.mediaPath);
        setStatus("Your clip is ready.");
        setBusy(false);
        return;
      }
      if (body.status === "failed") {
        setError(typeof body.error === "string" ? body.error : "Video generation failed.");
        setStatus("The clip did not finish.");
        setBusy(false);
        return;
      }
      setStatus("Replicate is rendering the 5 second clip.");
    }
    setError("The render took too long. Check again in a minute.");
    setBusy(false);
  }

  async function onGenerate() {
    setError("");
    setMediaPath("");
    const text = prompt.trim();
    if (text.length < 3) {
      setError("Enter a prompt of at least 3 characters.");
      return;
    }
    setBusy(true);
    setStatus("Sending the prompt to Replicate.");
    const device = localDeviceId();
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: text, deviceId: device, aspectRatio: aspect }),
      });
      const body = await response.json().catch(() => ({}));
      if (typeof body.remaining === "number") setRemaining(body.remaining);
      if (!response.ok) {
        setError(typeof body.error === "string" ? body.error : "Generation failed.");
        setStatus("Nothing was rendered.");
        setBusy(false);
        return;
      }
      setStatus("Replicate accepted the clip.");
      await poll(String(body.id), device);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not reach the server.");
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)]">
      <section className="rounded-3xl border border-white/10 bg-[#0d1e2c]/85 p-5">
        <label htmlFor="prompt" className="text-sm text-[#d5e4ee]">
          Prompt
        </label>
        <textarea
          id="prompt"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          maxLength={1000}
          rows={6}
          placeholder="Describe one 5-second shot."
          className="mt-2 w-full rounded-2xl border border-white/10 bg-[#051018] px-3 py-3 outline-none focus:border-[#70e2d2]"
        />
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Prompt presets">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="rounded-full border border-white/15 px-3 py-1.5 text-sm hover:border-[#70e2d2] hover:text-[#70e2d2]"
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
              className={`rounded-full px-3 py-1.5 text-sm ${aspect === option ? "bg-[#70e2d2] text-[#062028]" : "border border-white/15"}`}
              onClick={() => setAspect(option)}
            >
              {option}
            </button>
          ))}
        </div>
        <p className="mt-4 text-sm text-[#91a9ba]">
          {remaining === null ? "Checking free clips." : `${remaining} of ${limit} free clips left today.`}
        </p>
        <button
          type="button"
          onClick={onGenerate}
          disabled={busy || remaining === 0}
          className="mt-4 w-full rounded-2xl bg-[#70e2d2] px-4 py-3 font-bold text-[#062028] disabled:cursor-wait disabled:opacity-60"
        >
          {busy ? "Rendering…" : "Generate video"}
        </button>
        <p role="status" className="mt-3 text-sm text-[#d5e4ee]">
          {status}
        </p>
        {error ? (
          <p role="alert" className="mt-2 text-sm text-[#ff877c]">
            {error}
          </p>
        ) : null}
      </section>

      <section className="rounded-3xl border border-white/10 bg-[#0d1e2c]/85 p-5">
        <p className="text-[11px] uppercase tracking-[0.16em] text-[#70e2d2]">Result</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight">{mediaPath ? "Ready to play" : "No clip yet"}</h2>
        {mediaPath ? (
          <>
            <video className="mt-4 aspect-[9/16] w-full rounded-2xl bg-black" controls playsInline src={mediaPath} />
            <a className="mt-4 inline-block rounded-full border border-[#70e2d2]/40 px-4 py-2 text-sm text-[#70e2d2]" href={mediaPath} download>
              Download MP4
            </a>
          </>
        ) : (
          <p className="mt-4 text-sm leading-6 text-[#91a9ba]">
            The finished file stays on this server. A small Made with ReelMint mark is burned in when FFmpeg is available.
          </p>
        )}
      </section>
    </div>
  );
}
