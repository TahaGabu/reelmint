"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";

import { Icon } from "@/components/Icon";

const STORAGE_KEY = "reelmint-onboarded";

const SLIDES = [
  {
    kicker: "Free AI video generator",
    title: "Turn a sentence into a cinematic clip.",
    body: "Describe one shot and get a 5-second AI video with sound, ready for Reels, Shorts, and Status.",
  },
  {
    kicker: "Start fast",
    title: "Pick a template, then make it yours.",
    body: "Choose a mood and a vertical, square, or wide frame, then tweak the words. No editing skills needed.",
  },
  {
    kicker: "Safe by design",
    title: "Free every day. Private by default.",
    body: "Your first clip is free, with no account. After that, watch a short ad to earn a credit, and watch again to save more. You can report anything that looks wrong.",
  },
];

export function GetStarted({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    setOpen(localStorage.getItem(STORAGE_KEY) !== "1");
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  function finish() {
    localStorage.setItem(STORAGE_KEY, "1");
    setOpen(false);
  }

  const slide = SLIDES[step];
  const last = step === SLIDES.length - 1;

  return (
    <>
    {children}
    {open ? (
    <div className="onboard" role="dialog" aria-modal="true" aria-labelledby="onboard-title">
      <section className="onboard-card" key={step}>
        <div className="onboard-top">
          <span className="brand-mark" aria-hidden="true">
            <span className="brand-iris" />
          </span>
          {!last ? (
            <button type="button" className="onboard-skip" onClick={() => setStep(SLIDES.length - 1)}>
              Skip
            </button>
          ) : null}
        </div>
        <div className="onboard-visual" aria-hidden="true">
          {step === 0 ? <div className="iris iris-xl" /> : null}
          {step === 1 ? (
            <div className="fan">
              <span style={{ background: "linear-gradient(135deg,#f0b429,#a3471f)" }}>Motivational</span>
              <span style={{ background: "linear-gradient(135deg,#ff7eb6,#4b2bd6)" }}>Anime</span>
              <span style={{ background: "linear-gradient(135deg,#7ef0d8,#145a64)" }}>Product</span>
            </div>
          ) : null}
          {step === 2 ? (
            <div className="trust">
              <span>
                <Icon name="flash" size={14} />
                First clip free
              </span>
              <span>
                <Icon name="check" size={14} />
                No account
              </span>
              <span>
                <Icon name="flag" size={14} />
                Report any clip
              </span>
            </div>
          ) : null}
        </div>
        <p className="eyebrow">{slide.kicker}</p>
        <h1 id="onboard-title">{slide.title}</h1>
        <p className="onboard-body">{slide.body}</p>
        <div className="onboard-dots" aria-hidden="true">
          {SLIDES.map((item, index) => (
            <span key={item.kicker} className={index === step ? "dot on" : "dot"} />
          ))}
        </div>
        <button type="button" className="btn btn-primary btn-lg mt-6 w-full" onClick={() => (last ? finish() : setStep(step + 1))}>
          {last ? (
            <>
              <Icon name="sparkles" />
              Get started
            </>
          ) : (
            "Continue"
          )}
        </button>
        <p className="fine">
          {last ? (
            <>
              By continuing you agree to the <Link href="/terms">Terms of Use</Link> and <Link href="/privacy-policy">Privacy Policy</Link>.
            </>
          ) : (
            <>&nbsp;</>
          )}
        </p>
      </section>
    </div>
    ) : null}
    </>
  );
}
