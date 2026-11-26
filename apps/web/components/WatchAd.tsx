"use client";

import { useEffect, useRef, useState } from "react";

import { Icon } from "@/components/Icon";

const SECONDS = 15;

/** A closable rewarded message. Closing early does not grant a credit. */
export function WatchAd({ open, onClose, onReward }: { open: boolean; onClose: () => void; onReward: () => void }) {
  const [left, setLeft] = useState(SECONDS);
  const reward = useRef(onReward);
  reward.current = onReward;

  useEffect(() => {
    if (!open) return;
    setLeft(SECONDS);
    const timer = setInterval(() => {
      setLeft((value) => {
        if (value <= 1) {
          clearInterval(timer);
          reward.current();
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [open]);

  if (!open) return null;
  const done = left <= 0;

  return (
    <div className="ad-gate" role="dialog" aria-modal="true" aria-labelledby="ad-title">
      <div className="ad-card">
        <p className="eyebrow">Sponsored</p>
        <h2 id="ad-title">One short message, then a free credit</h2>
        <p className="muted">Watch to the end and AI Video Generator adds 1 credit on this device. You can close this at any time. Closing early adds nothing.</p>
        <div className="ad-timer" aria-live="polite">
          <strong>{done ? "Credit added" : `${left}s`}</strong>
          <div className="track">
            <span style={{ width: `${((SECONDS - left) / SECONDS) * 100}%` }} />
          </div>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          <Icon name="close" />
          {done ? "Close" : "Close without a credit"}
        </button>
      </div>
    </div>
  );
}
