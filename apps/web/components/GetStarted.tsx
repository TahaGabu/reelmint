"use client";

import { useEffect, useState, type ReactNode } from "react";

const STORAGE_KEY = "reelmint-onboarded";

const SLIDES = [
  {
    kicker: "Welcome",
    title: "Light the frame.",
    body: "ReelMint is a small film gate. You describe one shot, and it comes back as a 5-second clip.",
  },
  {
    kicker: "The shot",
    title: "Write what the camera sees.",
    body: "Pick a mood or type the light, the place, and the move. Vertical, square, and wide frames are all here.",
  },
  {
    kicker: "The gate",
    title: "This device calls Replicate.",
    body: "The page sends the shot itself. Three free clips are kept on this device each day, then the count resets.",
  },
];

export function GetStarted({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    setOpen(localStorage.getItem(STORAGE_KEY) !== "1");
    setReady(true);
  }, []);

  function finish() {
    localStorage.setItem(STORAGE_KEY, "1");
    setOpen(false);
  }

  if (!ready) return null;
  if (!open) return children;

  const slide = SLIDES[step];
  const last = step === SLIDES.length - 1;

  return (
    <div className="onboard">
      <section className="onboard-card" aria-labelledby="onboard-title">
        <div className="stage-iris" aria-hidden="true" />
        <p className="onboard-kicker">{slide.kicker}</p>
        <h1 id="onboard-title">{slide.title}</h1>
        <p>{slide.body}</p>
        <div className="onboard-dots" aria-hidden="true">
          {SLIDES.map((item, index) => (
            <span key={item.kicker} className={index === step ? "dot on" : "dot"} />
          ))}
        </div>
        <div className="onboard-actions">
          <button type="button" className="onboard-skip" onClick={finish}>
            Skip
          </button>
          <button type="button" className="mint-btn onboard-next" onClick={() => (last ? finish() : setStep(step + 1))}>
            {last ? "Start creating" : "Next"}
          </button>
        </div>
      </section>
    </div>
  );
}
