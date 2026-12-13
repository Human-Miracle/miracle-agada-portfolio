"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { instrumentSerif } from "@/lib/serifFont";
import "./VantarBlocks.css";

/** True while the element is at least `threshold` on screen. */
function useOnScreen<T extends HTMLElement>(threshold = 0.35) {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) return setOn(true);
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, on] as const;
}

/** Flips to true the first time the element is seen. */
function useSeen<T extends HTMLElement>(threshold = 0.3) {
  const [ref, on] = useOnScreen<T>(threshold);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (on) setSeen(true);
  }, [on]);
  return [ref, seen] as const;
}

function useReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => setR(window.matchMedia("(prefers-reduced-motion: reduce)").matches), []);
  return r;
}

/* ------------------------------------------------------------------ */
/* PhoneFlow: app screens played in a phone, with the steps alongside. */
/* ------------------------------------------------------------------ */

export type PhoneStep = {
  src: string;
  /** Steps that share a title are one chapter (a frame-by-frame sequence). */
  title: string;
  note?: string;
  /** For screens taller than the phone: scroll down while shown. */
  tall?: boolean;
  /** How long this step stays, in ms (defaults to the flow's interval). */
  ms?: number;
};

export function PhoneFlow({
  label,
  steps,
  interval = 2800,
  caption,
  sequence = false,
  tone,
}: {
  label: string;
  steps: PhoneStep[];
  interval?: number;
  caption?: string;
  /** Frame-by-frame mode: quick cuts instead of slow crossfades. */
  sequence?: boolean;
  /** "warm": a gold glow instead of Vantar blue. */
  tone?: "warm";
}) {
  const [ref, onScreen] = useOnScreen<HTMLDivElement>();
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const n = steps.length;
  const chapters = steps.reduce<{ title: string; start: number; note?: string }[]>((acc, s, k) => {
    if (!acc.length || acc[acc.length - 1].title !== s.title) acc.push({ title: s.title, start: k, note: s.note });
    else if (s.note && !acc[acc.length - 1].note) acc[acc.length - 1].note = s.note;
    return acc;
  }, []);
  const chapter = chapters.reduce((c, ch, k) => (ch.start <= i ? k : c), 0);
  const ms = steps[i]?.ms ?? (steps[i]?.tall ? interval * 1.8 : interval);
  const running = playing && onScreen && !reduce;

  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => setI((k) => (k + 1) % n), ms);
    return () => window.clearTimeout(t);
  }, [running, i, n, ms]);

  // Warm the next few frames so cuts don't flash.
  useEffect(() => {
    for (let k = 1; k <= 3; k++) {
      const img = new Image();
      img.src = steps[(i + k) % n].src;
    }
  }, [i, n, steps]);

  const go = (k: number) => setI(((k % n) + n) % n);
  const touch = useRef<number | null>(null);

  return (
    <div
      ref={ref}
      className={`vb-pf media-wide ${instrumentSerif.variable} ${sequence ? "seq" : ""} ${tone ?? ""}`}
      style={{ ["--vb-ms" as string]: `${ms}ms` }}
    >
      <div
        className="vb-pf-phone"
        onClick={() => go(i + 1)}
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
          touch.current = null;
        }}
        role="button"
        tabIndex={0}
        aria-label={`${label}: next screen`}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(i + 1);
          if (e.key === "ArrowLeft") go(i - 1);
        }}
      >
        <div className="vb-pf-screen">
          {steps.map((s, k) => {
            const near = Math.abs(k - i) <= 2 || (i >= n - 2 && k <= 1);
            return (
              <div key={s.src + k} className={`vb-pf-shot ${k === i ? "on" : ""} ${s.tall ? "tall" : ""}`}>
                {near && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.src} alt={k === i ? `${label}: ${s.title}` : ""} draggable={false} loading="lazy" decoding="async" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="vb-pf-side">
        <div className="vb-pf-head">
          <p className="vb-kicker">
            {label} <span>{String(chapter + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}</span>
          </p>
          <button
            type="button"
            className="vb-pf-play"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause" : "Play"}
          >
            {playing ? "❚❚ Pause" : "▶ Play"}
          </button>
        </div>
        <div className="vb-pf-bar" aria-hidden="true">
          <i key={i + (running ? "r" : "p")} className={running ? "run" : ""} />
        </div>
        <ol className="vb-pf-list">
          {chapters.map((c, k) => (
            <li key={c.title + k} className={k === chapter ? "on" : k < chapter ? "done" : ""}>
              <button type="button" onClick={() => go(c.start)}>
                <em>{String(k + 1).padStart(2, "0")}</em>
                <span>{c.title}</span>
              </button>
              {k === chapter && c.note && <p className="vb-pf-note">{c.note}</p>}
            </li>
          ))}
        </ol>
        {caption && <p className="vb-pf-cap">{caption}</p>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Converter: add in local currency, see the dollar amount, rate lock.  */
/* ------------------------------------------------------------------ */

export function Converter({
  from = "NGN",
  amount = 150000,
  rate = 1500,
  fee = 0.01,
}: {
  from?: string;
  amount?: number;
  rate?: number;
  fee?: number;
}) {
  const [ref, onScreen] = useOnScreen<HTMLDivElement>(0.4);
  const reduce = useReducedMotion();
  const digits = String(amount);
  const [typed, setTyped] = useState(reduce ? digits.length : 0);
  const [lock, setLock] = useState(30);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (reduce) {
      setTyped(digits.length);
      setDone(true);
    }
  }, [reduce, digits.length]);

  // Type the amount, count the lock down, confirm, then start again.
  useEffect(() => {
    if (!onScreen || reduce) return;
    let t = 0;
    if (typed < digits.length) t = window.setTimeout(() => setTyped((k) => k + 1), typed ? 160 : 700);
    else if (!done && lock > 24) t = window.setTimeout(() => setLock((s) => s - 1), 1000);
    else if (!done) t = window.setTimeout(() => setDone(true), 300);
    else
      t = window.setTimeout(() => {
        setTyped(0);
        setLock(30);
        setDone(false);
      }, 3200);
    return () => window.clearTimeout(t);
  }, [onScreen, reduce, typed, lock, done, digits.length]);

  const value = Number(digits.slice(0, typed) || 0);
  const usd = (value / rate) * (1 - fee);
  return (
    <div ref={ref} className={`vb-cv ${instrumentSerif.variable}`}>
      <div className="vb-cv-card">
        <div className="vb-cv-row">
          <div>
            <p className="vb-cv-label">You add</p>
            <p className="vb-cv-num">
              {value.toLocaleString("en-US")}
              {typed < digits.length && <b className="vb-caret" />}
            </p>
          </div>
          <span className="vb-cv-ccy">
            <i className="ng" aria-hidden="true" />
            {from}
          </span>
        </div>
        <div className="vb-cv-swap" aria-hidden="true">
          ⇅
        </div>
        <div className="vb-cv-row">
          <div>
            <p className="vb-cv-label">You get</p>
            <p className="vb-cv-num">{usd.toFixed(2)}</p>
          </div>
          <span className="vb-cv-ccy">
            <i className="us" aria-hidden="true" />
            USD
          </span>
        </div>
        <div className="vb-cv-foot">
          <span>
            1 USD = {rate.toLocaleString("en-US")} {from} · {fee * 100}% fee
          </span>
          <span className="vb-cv-lock">
            <i aria-hidden="true" />
            Rate locked {lock}s
          </span>
        </div>
      </div>
      <div className={`vb-cv-toast ${done ? "on" : ""}`} aria-live="polite">
        <span aria-hidden="true">✓</span>
        <div>
          <strong>${usd.toFixed(2)} added</strong>
          <small>Ready to invest</small>
        </div>
      </div>
      <p className="vb-cv-note">Illustrative example, as on vantar.co</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Allocation: portfolio mixes as stacked bars that fill in.            */
/* ------------------------------------------------------------------ */

export type Mix = { name: string; parts: number[] };

const MIX_KEYS = ["US stocks", "International", "Bonds", "Cash"];

export function Allocation({ mixes, caption }: { mixes: Mix[]; caption?: string }) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  return (
    <figure ref={ref} className={`vb-al ${instrumentSerif.variable} ${seen ? "in" : ""}`}>
      <div className="vb-al-grid">
        {mixes.map((m, mi) => (
          <div key={m.name} className="vb-al-mix">
            <p className="vb-al-name">{m.name}</p>
            <p className="vb-al-big">
              {m.parts[0] + m.parts[1]}
              <small>% stocks</small>
            </p>
            <div className="vb-al-bar">
              {m.parts.map((v, k) => (
                <i
                  key={k}
                  className={`k${k}`}
                  style={{ width: seen ? `${v}%` : "0%", transitionDelay: `${mi * 200 + k * 120}ms` }}
                  title={`${MIX_KEYS[k]} ${v}%`}
                />
              ))}
            </div>
            <ul>
              {m.parts.map((v, k) => (
                <li key={k}>
                  <i className={`k${k}`} aria-hidden="true" />
                  {MIX_KEYS[k]} <span>{v}%</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* Compare: the same screen in two looks, with a draggable divider.     */
/* ------------------------------------------------------------------ */

export function Compare({
  before,
  after,
  beforeLabel = "Light",
  afterLabel = "Dark",
  caption,
  ratio = "1440 / 1024",
}: {
  before: string;
  after: string;
  beforeLabel?: string;
  afterLabel?: string;
  caption?: string;
  ratio?: string;
}) {
  const [ref, seen] = useSeen<HTMLElement>(0.4);
  const reduce = useReducedMotion();
  const [pos, setPos] = useState(50);
  const [touched, setTouched] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // A short sweep the first time it is seen, to show it can be dragged.
  useEffect(() => {
    if (!seen || touched || reduce) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const u = Math.min(1, (t - t0) / 2600);
      setPos(50 + Math.sin(u * Math.PI * 2) * 28 * (1 - u));
      if (u < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, touched, reduce]);

  const move = useCallback((clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100)));
  }, []);

  return (
    <figure ref={ref} className="vb-cmp media-wide">
      <div
        ref={box}
        className="vb-cmp-box"
        style={{ aspectRatio: ratio }}
        onPointerDown={(e) => {
          setTouched(true);
          (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          move(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons) move(e.clientX);
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={before} alt={beforeLabel} draggable={false} loading="lazy" />
        <div className="vb-cmp-after" style={{ clipPath: `inset(0 0 0 ${pos}%)` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={after} alt={afterLabel} draggable={false} loading="lazy" />
        </div>
        <span className="vb-cmp-tag l">{beforeLabel}</span>
        <span className="vb-cmp-tag r">{afterLabel}</span>
        <div className="vb-cmp-handle" style={{ left: `${pos}%` }}>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(pos)}
            aria-label={`Drag to compare ${beforeLabel} and ${afterLabel}`}
            onChange={(e) => {
              setTouched(true);
              setPos(Number(e.target.value));
            }}
          />
          <span aria-hidden="true">⟷</span>
        </div>
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* ProductGrid: the product family, each with its 3D render.            */
/* ------------------------------------------------------------------ */

export type Product = { name: string; body: string; img: string; chips?: string[]; soon?: boolean };

export function ProductGrid({ items }: { items: Product[] }) {
  const [ref, seen] = useSeen<HTMLDivElement>(0.15);
  return (
    <div ref={ref} className={`vb-pg media-wide ${instrumentSerif.variable} ${seen ? "in" : ""}`}>
      {items.map((p, k) => (
        <article key={p.name} className={`vb-pg-card ${k === 0 ? "lead" : ""}`} style={{ transitionDelay: `${k * 110}ms` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.img} alt="" loading="lazy" decoding="async" />
          <div className="vb-pg-text">
            <h3 className="vb-pg-name">
              {p.name}
              {p.soon && <span className="vb-pg-soon">Coming soon</span>}
            </h3>
            <p className="vb-pg-body">{p.body}</p>
            {p.chips && (
              <ul>
                {p.chips.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Illustrations: the 3D and 2D illustration set, floating gently.      */
/* ------------------------------------------------------------------ */

export type Illo = { src: string; label: string };

export function Illustrations({
  items,
  variant = "3d",
  caption,
}: {
  items: Illo[];
  variant?: "3d" | "2d";
  caption?: string;
}) {
  const [ref, seen] = useSeen<HTMLElement>(0.15);
  return (
    <figure ref={ref} className={`vb-il vb-il-${variant} media-wide ${seen ? "in" : ""}`}>
      <ul>
        {items.map((it, k) => (
          <li key={it.src} style={{ transitionDelay: `${k * 45}ms`, animationDelay: `${(k % 5) * -0.9}s` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={it.src} alt={it.label} loading="lazy" decoding="async" />
            <span>{it.label}</span>
          </li>
        ))}
      </ul>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
