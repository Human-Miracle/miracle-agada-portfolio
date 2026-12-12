"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { instrumentSerif } from "@/lib/serifFont";
import "./ScreenFlow.css";

export type ScreenStep = { src: string; title: string; note: string };

const STEP_MS = 4200;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Plays a desktop product flow screen by screen inside a browser frame.
 * Starts when it scrolls into view, pauses when it leaves, and can be
 * stepped with the rail, the arrows, the keyboard or a swipe.
 */
export default function ScreenFlow({
  label,
  url = "app.blochq.io/get-started",
  steps,
  caption,
  ratio = "2000 / 1422",
  pan = false,
}: {
  label: string;
  url?: string;
  steps: ScreenStep[];
  caption?: string;
  /** Aspect ratio of the window, e.g. "16 / 9". */
  ratio?: string;
  /** Slowly scroll tall screens from top to bottom while they show. */
  pan?: boolean;
}) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [reduce, setReduce] = useState(false);
  const root = useRef<HTMLElement>(null);
  const rail = useRef<HTMLOListElement>(null);
  const touchX = useRef<number | null>(null);
  const n = steps.length;

  useEffect(() => {
    setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = root.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), {
      threshold: 0.35,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Autoplay only while visible, unless the visitor paused it.
  useEffect(() => {
    setPlaying(inView && !userPaused && !reduce);
  }, [inView, userPaused, reduce]);

  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => setI((v) => (v + 1) % n), pan ? STEP_MS * 1.5 : STEP_MS);
    return () => window.clearTimeout(t);
  }, [playing, i, n, pan]);

  // Keep the active thumbnail in view inside the rail (not the page).
  useEffect(() => {
    const r = rail.current;
    const item = r?.children[i] as HTMLElement | undefined;
    if (!r || !item) return;
    const left = item.offsetLeft - (r.clientWidth - item.clientWidth) / 2;
    r.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
  }, [i, reduce]);

  const go = useCallback(
    (to: number) => {
      setI(((to % n) + n) % n);
    },
    [n],
  );

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(i + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(i - 1);
    }
  };

  const step = steps[i];

  return (
    <figure
      ref={root}
      className={`sf media-wide ${instrumentSerif.variable} ${pan ? "sf-pan" : ""}`}
      style={{ ["--sf-ms" as string]: `${pan ? STEP_MS * 1.5 : STEP_MS}ms`, ["--sf-ratio" as string]: ratio }}
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={onKey}
    >
      <div className="sf-bar">
        <span className="sf-label">{label}</span>
        <span className="sf-count">
          {pad(i + 1)} / {pad(n)}
        </span>
        <button
          type="button"
          className={`sf-play ${playing ? "on" : ""}`}
          onClick={() => setUserPaused(playing)}
          aria-label={playing ? "Pause flow" : "Play flow"}
        >
          <span className="sf-play-icon" aria-hidden="true">
            {playing ? "❚❚" : "▶"}
          </span>
          <span className="sf-play-text">{playing ? "Pause" : "Play flow"}</span>
        </button>
      </div>

      <div
        className="sf-window"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current == null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
          touchX.current = null;
        }}
      >
        <div className="sf-chrome" aria-hidden="true">
          <i />
          <i />
          <i />
          <span className="sf-url">{url}</span>
        </div>
        <div className="sf-stage">
          {steps.map((s, k) => (
            <div
              key={s.src}
              className={`sf-shot ${k === i ? "on" : ""}`}
              aria-hidden={k !== i}
            >
              <Image
                src={s.src}
                alt={k === i ? s.title : ""}
                fill
                sizes="(min-width: 768px) 1180px, 100vw"
                quality={85}
                priority={false}
                loading={Math.abs(k - i) <= 1 ? "eager" : "lazy"}
              />
            </div>
          ))}
          <button
            type="button"
            className="sf-nav prev"
            onClick={() => go(i - 1)}
            aria-label="Previous screen"
          >
            ←
          </button>
          <button
            type="button"
            className="sf-nav next"
            onClick={() => go(i + 1)}
            aria-label="Next screen"
          >
            →
          </button>
        </div>
        <div className="sf-progress" aria-hidden="true">
          {steps.map((s, k) => (
            <span
              key={s.src}
              className={k < i ? "done" : k === i ? (playing ? "run" : "hold") : ""}
            >
              <b key={`${i}-${playing}`} />
            </span>
          ))}
        </div>
      </div>

      <div className="sf-notes" aria-live="polite">
        <span className="sf-num">{pad(i + 1)}</span>
        <div key={i} className="sf-copy">
          <h3 className="sf-title">{step.title}</h3>
          <p className="sf-note">{step.note}</p>
        </div>
      </div>

      <ol ref={rail} className="sf-rail">
        {steps.map((s, k) => (
          <li key={s.src}>
            <button
              type="button"
              className={k === i ? "on" : ""}
              onClick={() => go(k)}
              aria-label={`Screen ${k + 1}: ${s.title}`}
              aria-current={k === i ? "step" : undefined}
            >
              <span className="sf-thumb">
                <Image src={s.src} alt="" fill sizes="180px" quality={60} />
              </span>
              <span className="sf-thumb-label">
                <em>{pad(k + 1)}</em> {s.title}
              </span>
            </button>
          </li>
        ))}
      </ol>

      {caption && (
        <figcaption>
          <p className="mt-2 text-sm">{caption}</p>
        </figcaption>
      )}
    </figure>
  );
}
