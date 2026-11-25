"use client";

import { useEffect, useRef, useState } from "react";

import { Icon } from "@/components/Icon";

export const CLIP_REASONS = [
  "Sexual or nude content",
  "Involves a minor",
  "Violent or graphic",
  "Hateful or harassing",
  "Real person without consent",
  "Misleading or harmful",
  "Something else",
];

export const PROBLEM_REASONS = ["A clip failed", "Video will not play", "The page is broken", "Limits or allowance", "Something else"];

type Props = {
  open: boolean;
  onClose: () => void;
  kind: "clip" | "problem";
  clipId?: string;
  prompt?: string;
  onSent?: () => void;
};

export function ReportDialog({ open, onClose, kind, clipId, prompt, onSent }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setReason("");
      setNote("");
      setState("idle");
      setError("");
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState("sending");
    setError("");
    try {
      const response = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, reason, note: note.trim(), clipId, prompt, platform: "web" }),
      });
      if (!response.ok) throw new Error();
      setState("sent");
      onSent?.();
    } catch {
      setState("idle");
      setError("The report did not go through. Try again in a moment.");
    }
  }

  const reasons = kind === "clip" ? CLIP_REASONS : PROBLEM_REASONS;

  return (
    <dialog ref={ref} className="sheet" onClose={onClose} onClick={(event) => event.target === ref.current && onClose()}>
      <div className="sheet-body">
        <div className="sheet-head">
          <h2>{state === "sent" ? "Thanks for telling us" : kind === "clip" ? "Report this clip" : "Report a problem"}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
        {state === "sent" ? (
          <div className="sent">
            <span className="sent-mark">
              <Icon name="check" size={28} />
            </span>
            <p>{kind === "clip" ? "We review every report. This clip has been removed from your library." : "Your message reached the team. We read every one."}</p>
            <button type="button" className="btn btn-primary w-full" onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <p className="muted">{kind === "clip" ? "What is wrong with this clip?" : "What went wrong?"}</p>
            <fieldset className="options">
              <legend className="sr-only">Reason</legend>
              {reasons.map((item) => (
                <label key={item} className={`option ${reason === item ? "on" : ""}`}>
                  <input type="radio" name="reason" value={item} checked={reason === item} onChange={() => setReason(item)} />
                  <span>{item}</span>
                </label>
              ))}
            </fieldset>
            <label className="sr-only" htmlFor="report-note">
              Details
            </label>
            <textarea id="report-note" className="field" rows={3} maxLength={600} placeholder="Add details (optional)" value={note} onChange={(event) => setNote(event.target.value)} />
            {error ? (
              <p role="alert" className="error-line">
                {error}
              </p>
            ) : null}
            <button type="submit" className="btn btn-primary mt-4 w-full" disabled={!reason || state === "sending"}>
              {state === "sending" ? "Sending…" : "Send report"}
            </button>
          </form>
        )}
      </div>
    </dialog>
  );
}
