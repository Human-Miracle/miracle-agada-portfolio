"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { instrumentSerif } from "@/lib/serifFont";
import "./LegacyBlocks.css";
import { Illustrated } from "./LegacyArt";

/* Legacy case-study figures. Every figure sits in the same numbered frame
   ("FIG. 03 — …") and only animates while it is on screen. */

function useOnScreen<T extends HTMLElement>(threshold = 0.3) {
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

function useSeen<T extends HTMLElement>(threshold = 0.3) {
  const [ref, on] = useOnScreen<T>(threshold);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (on) setSeen(true);
  }, [on]);
  return [ref, seen, on] as const;
}

function useReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => setR(window.matchMedia("(prefers-reduced-motion: reduce)").matches), []);
  return r;
}

/** Steps 0..n-1 every `ms` while `run` is true. */
function useTicker(n: number, ms: number, run: boolean) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!run || n < 2) return;
    const t = setInterval(() => setI((v) => (v + 1) % n), ms);
    return () => clearInterval(t);
  }, [n, ms, run]);
  return [i, setI] as const;
}

/** Inline **bold**, *italic* and `code`. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return (
    <>
      {parts.map((p, k) => {
        if (p.startsWith("**") && p.endsWith("**")) return <strong key={k}>{p.slice(2, -2)}</strong>;
        if (p.startsWith("`") && p.endsWith("`")) return <code key={k}>{p.slice(1, -1)}</code>;
        if (p.length > 2 && p.startsWith("*") && p.endsWith("*")) return <em key={k}>{p.slice(1, -1)}</em>;
        return <Fragment key={k}>{p}</Fragment>;
      })}
    </>
  );
}

function Frame({
  n,
  title,
  foot,
  wide,
  children,
  className = "",
}: {
  n?: string;
  title?: string;
  foot?: string;
  wide?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const [ref, seen] = useSeen<HTMLElement>(0.15);
  return (
    <figure ref={ref} className={`lg-fig ${wide ? "media-wide" : ""} ${seen ? "in" : ""} ${className}`}>
      <i className="lg-corner tl" aria-hidden="true" />
      <i className="lg-corner br" aria-hidden="true" />
      {title && (
        <header className="lg-fig-head">
          <span>
            {n ? `Fig. ${n} — ` : ""}
            {title}
          </span>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="8" cy="8" r="4.5" />
            <path d="M8 0v5M8 11v5M0 8h5M11 8h5" />
          </svg>
        </header>
      )}
      <div className="lg-fig-body">{children}</div>
      {foot && <figcaption className="lg-fig-foot">{foot}</figcaption>}
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* Beats: the four ideas of the product, each with its own live scene. */
/* ------------------------------------------------------------------ */

type Beat = { k: string; title: string; body: string };

function Wave({ n = 28, live = true }: { n?: number; live?: boolean }) {
  return (
    <div className={`lg-wave ${live ? "live" : ""}`} aria-hidden="true">
      {Array.from({ length: n }, (_, k) => (
        <i key={k} style={{ animationDelay: `${(k * 137) % 900}ms`, height: `${20 + ((k * 53) % 70)}%` }} />
      ))}
    </div>
  );
}

function Typed({ text, run, delay = 0, speed = 32 }: { text: string; run: boolean; delay?: number; speed?: number }) {
  const [n, setN] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!run) return setN(0);
    if (reduced) return setN(text.length);
    let t: ReturnType<typeof setTimeout>;
    let i = 0;
    const step = () => {
      i += 1;
      setN(i);
      if (i < text.length) t = setTimeout(step, speed);
    };
    t = setTimeout(step, delay);
    return () => clearTimeout(t);
  }, [text, run, delay, speed, reduced]);
  return (
    <>
      {text.slice(0, n)}
      {run && n < text.length && <span className="lg-caret" />}
    </>
  );
}

function BeatScene({ i, run }: { i: number; run: boolean }) {
  if (i === 0)
    return (
      <div className="lg-scene lg-sc-talk">
        <p className="lg-mono">Legacy — the loop, rebuilt live</p>
        <Wave n={30} live={run} />
        <p className="lg-q">
          <Typed run={run} text="“Tell me about the first shop you opened…”" />
        </p>
        <p className="lg-a">
          <Typed run={run} delay={1700} text="“Ah, 1978. Kano. I had one sewing machine and my mother's blessing—”" />
        </p>
        <p className="lg-mono dim">No keyboard. A patient interviewer.</p>
      </div>
    );
  if (i === 1)
    return (
      <div className="lg-scene lg-sc-cards">
        <p className="lg-mono">One 15-minute conversation</p>
        <div className={`lg-stack ${run ? "go" : ""}`}>
          {["Arriving in Lagos", "The first shop", "My mother's blessing", "Kano, 1978", "The sewing machine"].map(
            (t, k) => (
              <div key={t} className="lg-mini" style={{ ["--k" as string]: k }}>
                <span>Story {k + 1}</span>
                {t}
              </div>
            ),
          )}
          <div className="lg-one">
            <span className="lg-mono">Conversation · 15 min</span>
            <strong>The time I talked about Kano</strong>
            <em>5 stories inside</em>
          </div>
        </div>
        <p className="lg-mono dim">Five cards alarmed testers. One card made sense.</p>
      </div>
    );
  if (i === 2)
    return (
      <div className="lg-scene lg-sc-route">
        <p className="lg-mono">Cheapest model that does the job</p>
        {[
          ["Transcribe", "Whisper", "cheap"],
          ["Extract stories", "GPT-4.1 Mini", "cheap"],
          ["Write the book", "GPT-5", "premium"],
        ].map(([s, m, t], k) => (
          <div key={s} className={`lg-route ${run ? "go" : ""}`} style={{ ["--k" as string]: k }}>
            <span>{s}</span>
            <b>{m}</b>
            <i className={t}>{t}</i>
          </div>
        ))}
        <p className="lg-mono dim">Raw conversations never reach the premium tier.</p>
      </div>
    );
  return (
    <div className="lg-scene lg-sc-book">
      <div className="lg-tabs">
        {["Early Years", "Building My Life", "Life Reflections"].map((t, k) => (
          <span key={t} className={k === 1 ? "on" : ""}>
            {t}
          </span>
        ))}
      </div>
      <div className={`lg-page ${run ? "go" : ""}`}>
        <p className="lg-chap">Chapter 4 · The first shop in Kano</p>
        {[92, 100, 96, 78, 100, 88, 64].map((w, k) => (
          <i key={k} style={{ width: `${w}%`, ["--k" as string]: k }} className={k === 2 ? "hi" : ""} />
        ))}
        <p className="lg-folio">— 127 —</p>
      </div>
    </div>
  );
}

export function Beats({ beats }: { beats: Beat[] }) {
  const [ref, on] = useOnScreen<HTMLDivElement>(0.35);
  const reduced = useReducedMotion();
  const [hold, setHold] = useState(false);
  const [i, setI] = useTicker(beats.length, 7000, on && !hold && !reduced);
  return (
    <div ref={ref} className={`lg-beats media-wide ${instrumentSerif.variable}`}>
      <ol className="lg-beat-list">
        {beats.map((b, k) => (
          <li key={b.k} className={k === i ? "on" : ""}>
            <button
              type="button"
              onClick={() => {
                setI(k);
                setHold(true);
              }}
              aria-expanded={k === i}
            >
              <span className="lg-mono">
                Beat {String(k + 1).padStart(2, "0")} — {b.k}
              </span>
              <strong>{b.title}</strong>
            </button>
            <p>{b.body}</p>
            {k === i && !hold && !reduced && on && <span className="lg-beat-bar" />}
          </li>
        ))}
      </ol>
      <div className="lg-stage" aria-live="polite">
        <BeatScene key={i} i={i} run={on} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Metrics, product law, core model, audience spec                     */
/* ------------------------------------------------------------------ */

export function Metrics({ items }: { items: { label: string; value: string; note: string }[] }) {
  return (
    <div className="lg-metrics media-wide">
      {items.map((m) => (
        <div key={m.label}>
          <p className="lg-mono">{m.label}</p>
          <p className="lg-metric">{m.value}</p>
          <p className="lg-metric-note">{m.note}</p>
        </div>
      ))}
    </div>
  );
}

export function Law({ nots, statement }: { nots: string[]; statement: string }) {
  return (
    <Frame className="lg-law">
      <div className="lg-law-row">
        <span className="lg-mono">Product law —</span>
        {nots.map((t, k) => (
          <s key={t} style={{ ["--k" as string]: k }}>
            {t}
          </s>
        ))}
      </div>
      <p className="lg-law-text">{statement}</p>
    </Frame>
  );
}

type Node = { name: string; tag: string; body: string };
export function Core({ n, title, foot, nodes, rules }: { n?: string; title?: string; foot?: string; nodes: Node[]; rules: string[] }) {
  const [ref, on] = useOnScreen<HTMLDivElement>(0.3);
  const [i] = useTicker(nodes.length + 2, 1100, on);
  return (
    <Frame n={n} title={title} foot={foot} wide>
      <div ref={ref} className="lg-core">
        <ol className="lg-nodes">
          {nodes.map((nd, k) => (
            <li key={nd.name} className={k <= i ? "lit" : ""}>
              <div>
                <strong>{nd.name}</strong>
                <span className={`lg-tag ${k === 0 ? "solid" : ""}`}>{nd.tag}</span>
              </div>
              <p>{nd.body}</p>
            </li>
          ))}
        </ol>
        <ol className="lg-rules">
          {rules.map((r, k) => (
            <li key={k}>
              <span>{String(k + 1).padStart(2, "0")}</span>
              {r}
            </li>
          ))}
        </ol>
      </div>
    </Frame>
  );
}

export function Spec({ n, title, foot, rows }: { n?: string; title?: string; foot?: string; rows: { a: string; b: string }[] }) {
  return (
    <Frame n={n} title={title} foot={foot}>
      <div className="lg-spec">
        {rows.map((r, k) => (
          <div key={r.a} style={{ ["--k" as string]: k }}>
            <span className="lg-mono">{r.a}</span>
            <i aria-hidden="true">→</i>
            <p>{r.b}</p>
          </div>
        ))}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* What the user sees vs what the model thinks                         */
/* ------------------------------------------------------------------ */

export function Periods({
  n,
  title,
  foot,
  periods,
  topics,
  note,
}: {
  n?: string;
  title?: string;
  foot?: string;
  periods: string[];
  topics: { t: string; c: number }[];
  note: string;
}) {
  const [ref, on] = useOnScreen<HTMLDivElement>(0.3);
  const [tick] = useTicker(1000, 1400, on);
  const conf = (c: number, k: number) => {
    if (!tick) return c;
    const wob = Math.sin(tick * 1.7 + k * 2.3) * 0.06;
    return Math.max(0.3, Math.min(0.99, c + wob));
  };
  const order = useMemo(
    () => topics.map((t, k) => ({ ...t, k, v: conf(t.c, k) })).sort((a, b) => b.v - a.v),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tick, topics],
  );
  return (
    <Frame n={n} title={title} foot={foot}>
      <div ref={ref} className={`lg-periods ${instrumentSerif.variable}`}>
        <p className="lg-mono">
          User-facing <span className="lg-tag solid">Stable</span>
        </p>
        <div className="lg-period-row">
          {periods.map((p, k) => (
            <div key={p}>
              <span className="lg-mono">Period {String(k + 1).padStart(2, "0")}</span>
              <strong>{p}</strong>
            </div>
          ))}
        </div>
        <p className="lg-line">
          <span>The model never crosses this line</span>
        </p>
        <p className="lg-mono">
          System-facing <span className="lg-tag">Probabilistic · disposable</span>
        </p>
        <div className="lg-topics">
          {order.map((t) => (
            <span key={t.t}>
              {t.t}
              <i>conf {t.v.toFixed(2)}</i>
            </span>
          ))}
        </div>
        <p className="lg-periods-note">{note}</p>
      </div>
    </Frame>
  );
}

export function Excavate({ n, title, foot, said, weak, strong }: { n?: string; title?: string; foot?: string; said: string; weak: string; strong: string }) {
  return (
    <Frame n={n} title={title} foot={foot}>
      <div className={`lg-exc ${instrumentSerif.variable}`}>
        <p className="lg-said">{said}</p>
        <div className="lg-exc-row">
          <div className="weak">
            <span className="lg-mono">✕ Weak — collects facts</span>
            <s>{weak}</s>
          </div>
          <div className="strong">
            <span className="lg-mono">✓ Strong — opens a memory</span>
            <p>{strong}</p>
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* Silence: a two-minute pause, played back in twelve seconds          */
/* ------------------------------------------------------------------ */

type Phase = { from: number; to: number; range: string; label: string; quote?: string };
export function Silence({ n, title, foot, phases, note }: { n?: string; title?: string; foot?: string; phases: Phase[]; note: string }) {
  const [ref, on] = useOnScreen<HTMLDivElement>(0.4);
  const reduced = useReducedMotion();
  const end = phases[phases.length - 1].to;
  const [t, setT] = useState(reduced ? end : 0);
  useEffect(() => {
    if (!on || reduced) return;
    let raf = 0;
    let t0 = performance.now();
    const loop = (now: number) => {
      const s = ((now - t0) / 1000) * 11;
      if (s > end + 22) t0 = now;
      setT(Math.min(end, s));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [on, reduced, end]);
  const mm = `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
  return (
    <Frame n={n} title={title} foot={foot}>
      <div ref={ref} className={`lg-silence ${instrumentSerif.variable}`}>
        <div className="lg-sil-clock">
          <span className="lg-mono">Silence</span>
          <b>{t >= end ? "2:00+" : mm}</b>
        </div>
        <div className="lg-sil-track">
          {phases.map((p, k) => {
            const w = ((p.to - p.from) / end) * 100;
            const fill = Math.max(0, Math.min(1, (t - p.from) / (p.to - p.from)));
            return (
              <div key={p.range} className={`lg-sil-ph ph${k} ${t >= p.from ? "on" : ""}`} style={{ flexBasis: `${w}%` }}>
                <span className="lg-sil-bar">
                  <i style={{ transform: `scaleX(${fill})` }} />
                </span>
                <span className="lg-mono">{p.range}</span>
                <strong>{p.label}</strong>
                {p.quote && <em>{p.quote}</em>}
              </div>
            );
          })}
        </div>
        <p className="lg-sil-note">{note}</p>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* The tape: audio scrolls past a fixed red playhead                   */
/* ------------------------------------------------------------------ */

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function Tape({ n, title, foot, label, total = 907, start = 161 }: { n?: string; title?: string; foot?: string; label: string; total?: number; start?: number }) {
  const [ref, on] = useOnScreen<HTMLDivElement>(0.45);
  const reduced = useReducedMotion();
  const [pos, setPos] = useState(start);
  const [paused, setPaused] = useState(false);
  const drag = useRef<{ x: number; p: number } | null>(null);
  const PX = 6; // pixels per second of audio
  const bars = useMemo(() => {
    let s = 7;
    return Array.from({ length: total }, (_, k) => {
      s = (s * 9301 + 49297) % 233280;
      const r = s / 233280;
      const env = 0.45 + 0.55 * Math.abs(Math.sin(k / 23)) * Math.abs(Math.cos(k / 61));
      return Math.round(12 + 82 * env * (0.35 + 0.65 * r));
    });
  }, [total]);
  useEffect(() => {
    if (!on || paused || reduced) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (!drag.current) setPos((p) => (p + dt > total ? 0 : p + dt));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [on, paused, reduced, total]);
  const skip = (d: number) => setPos((p) => Math.max(0, Math.min(total, p + d)));
  return (
    <Frame n={n} title={title} foot={foot}>
      <div ref={ref} className="lg-tape">
        <div
          className="lg-tape-win"
          role="slider"
          tabIndex={0}
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={Math.round(pos)}
          aria-valuetext={fmt(pos)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") skip(-5);
            if (e.key === "ArrowRight") skip(5);
            if (e.key === " ") {
              e.preventDefault();
              setPaused((v) => !v);
            }
          }}
          onPointerDown={(e) => {
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, p: pos };
          }}
          onPointerMove={(e) => {
            if (!drag.current) return;
            const p = drag.current.p - (e.clientX - drag.current.x) / PX;
            setPos(Math.max(0, Math.min(total, p)));
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
        >
          <div className="lg-tape-strip" style={{ transform: `translateX(${-pos * PX}px)` }}>
            {bars.map((h, k) => (
              <i key={k} style={{ height: `${h}%` }} className={k < pos ? "past" : ""} />
            ))}
          </div>
          <span className="lg-playhead" aria-hidden="true" />
        </div>
        <div className="lg-tape-ctl">
          <button type="button" onClick={() => skip(-15)} aria-label="Back 15 seconds">
            ‹ 15
          </button>
          <button type="button" className="pp" onClick={() => setPaused((v) => !v)} aria-label={paused ? "Play" : "Pause"}>
            {paused ? "▶" : "❚❚"}
          </button>
          <button type="button" onClick={() => skip(15)} aria-label="Forward 15 seconds">
            15 ›
          </button>
        </div>
        <p className="lg-tape-time">
          {fmt(pos)} / {fmt(total)} — “{label}”
        </p>
        <p className="lg-mono dim lg-tape-hint">Drag the tape to seek</p>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* Architecture, routing, async pipeline, staging-then-swap            */
/* ------------------------------------------------------------------ */

export function Arch({
  n,
  title,
  foot,
  layers,
  link,
  stores,
}: {
  n?: string;
  title?: string;
  foot?: string;
  layers: Node[];
  link: string;
  stores: { name: string; body: string }[];
}) {
  return (
    <Frame n={n} title={title} foot={foot}>
      <div className="lg-arch">
        {layers.map((l, k) => (
          <Fragment key={l.name}>
            {k > 0 && (
              <p className="lg-arch-link">
                <span className="lg-pulse" />
                {link}
              </p>
            )}
            <div className="lg-arch-box">
              <div>
                <strong>{l.name}</strong>
                <span className="lg-tag">{l.tag}</span>
              </div>
              <p>{l.body}</p>
            </div>
          </Fragment>
        ))}
        <span className="lg-arch-stem" aria-hidden="true" />
        <div className="lg-arch-stores">
          {stores.map((s) => (
            <div key={s.name}>
              <strong>{s.name}</strong>
              <p>{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
}

type Route = { stage: string; model: string; tier: string; body: string };
export function Routing({ n, title, foot, rows }: { n?: string; title?: string; foot?: string; rows: Route[] }) {
  return (
    <Frame n={n} title={title} foot={foot}>
      <div className="lg-routing">
        {rows.map((r, k) => (
          <div key={r.stage} className={r.tier.toLowerCase().replace(/[^a-z]/g, "")} style={{ ["--k" as string]: k }}>
            <span className="lg-mono">{String(k + 1).padStart(2, "0")}</span>
            <strong>{r.stage}</strong>
            <span className="lg-model">{r.model}</span>
            <span className="lg-tag">{r.tier}</span>
            <p>{r.body}</p>
          </div>
        ))}
      </div>
    </Frame>
  );
}

export function Pipeline({ n, title, foot, steps }: { n?: string; title?: string; foot?: string; steps: string[] }) {
  const [ref, on] = useOnScreen<HTMLDivElement>(0.4);
  const [i] = useTicker(steps.length + 3, 650, on);
  return (
    <Frame n={n} title={title} foot={foot}>
      <div ref={ref} className="lg-pipe">
        {steps.map((s, k) => (
          <Fragment key={s}>
            <span className={`${k === 0 ? "first" : ""} ${k < i ? "done" : ""} ${k === i ? "now" : ""}`}>
              {k === i && <i className="lg-pulse" />}
              {s}
            </span>
            {k < steps.length - 1 && <b aria-hidden="true">→</b>}
          </Fragment>
        ))}
      </div>
    </Frame>
  );
}

export function Swap({ n, title, foot, steps }: { n?: string; title?: string; foot?: string; steps: Node[] }) {
  const [ref, on] = useOnScreen<HTMLDivElement>(0.4);
  const [i] = useTicker(steps.length + 1, 1500, on);
  return (
    <Frame n={n} title={title} foot={foot}>
      <div ref={ref} className="lg-swap">
        {steps.map((s, k) => (
          <div key={s.name} className={`${k <= i ? "on" : ""} t-${s.tag.toLowerCase()}`}>
            <div>
              <span className="lg-mono">{String(k + 1).padStart(2, "0")}</span>
              <span className="lg-tag">{s.tag}</span>
            </div>
            <strong>{s.name}</strong>
            <p>{s.body}</p>
          </div>
        ))}
      </div>
    </Frame>
  );
}

export function Survives({ n, title, foot, rows }: { n?: string; title?: string; foot?: string; rows: { fail: string; keep: string }[] }) {
  return (
    <Frame n={n} title={title} foot={foot}>
      <div className={`lg-survive ${instrumentSerif.variable}`}>
        {rows.map((r, k) => (
          <div key={r.fail} style={{ ["--k" as string]: k }}>
            <span className="lg-fail">
              <b>✕</b>
              {r.fail}
            </span>
            <span className="lg-mono">→ user still has</span>
            <strong>{r.keep}</strong>
          </div>
        ))}
      </div>
    </Frame>
  );
}

type Post = { title: string; tag: string; symptom: string; cause: string; rule: string };
export function Postmortems({ n, title, foot, items }: { n?: string; title?: string; foot?: string; items: Post[] }) {
  return (
    <Frame n={n} title={title} foot={foot} wide>
      <div className="lg-posts">
        {items.map((p) => (
          <article key={p.title}>
            <div>
              <strong>{p.title}</strong>
              <span className="lg-tag">{p.tag}</span>
            </div>
            <dl>
              <dt>Symptom</dt>
              <dd>{p.symptom}</dd>
              <dt>Cause</dt>
              <dd>{p.cause}</dd>
              <dt className="r">Rule</dt>
              <dd className="r">{p.rule}</dd>
            </dl>
          </article>
        ))}
      </div>
    </Frame>
  );
}

export function Gauntlet({
  n,
  title,
  foot,
  steps,
  limits,
}: {
  n?: string;
  title?: string;
  foot?: string;
  steps: string[];
  limits: { n: string; label: string }[];
}) {
  const [ref, on] = useOnScreen<HTMLDivElement>(0.4);
  const [i] = useTicker(steps.length + 2, 600, on);
  return (
    <Frame n={n} title={title} foot={foot} wide>
      <div ref={ref} className="lg-gaunt">
        <div className="lg-pipe">
          {steps.map((s, k) => (
            <Fragment key={s}>
              <span className={`${k < i ? "done" : ""} ${k === i ? "now" : ""}`}>{s}</span>
              {k < steps.length - 1 && <b aria-hidden="true">→</b>}
            </Fragment>
          ))}
        </div>
        <p className="lg-mono">Rate limits — per user, on everything</p>
        <div className="lg-limits">
          {limits.map((l) => (
            <div key={l.label}>
              <b>{l.n}</b>
              <span>{l.label}</span>
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* Unit economics, the Nigeria finding, the gap analysis               */
/* ------------------------------------------------------------------ */

type Cost = { label: string; lo: number; hi: number };
type Price = { price: string; margin: number; label: string };
export function Costs({
  n,
  title,
  foot,
  total,
  items,
  prices,
  note,
}: {
  n?: string;
  title?: string;
  foot?: string;
  total: string;
  items: Cost[];
  prices: Price[];
  note: string;
}) {
  const max = Math.max(...items.map((c) => c.hi));
  const money = (v: number) => `$${v.toFixed(2)}`;
  return (
    <Frame n={n} title={title} foot={foot} wide>
      <div className={`lg-costs ${instrumentSerif.variable}`}>
        <div>
          <p className="lg-mono">Monthly cost per active user</p>
          <p className="lg-total">{total}</p>
          <ul>
            {items.map((c, k) => (
              <li key={c.label} style={{ ["--k" as string]: k }}>
                <span>{c.label}</span>
                <span className="lg-range">
                  <i style={{ left: `${(c.lo / max) * 100}%`, width: `${Math.max(1.5, ((c.hi - c.lo) / max) * 100)}%` }} />
                </span>
                <b>{c.lo === c.hi ? money(c.lo) : `${money(c.lo)}–${c.hi.toFixed(2)}`}</b>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="lg-mono">Pricing against that cost</p>
          <div className="lg-prices">
            {prices.map((p, k) => (
              <div key={p.price} style={{ ["--k" as string]: k }}>
                <strong>{p.price}</strong>
                <span className="lg-margin">
                  <i style={{ ["--m" as string]: `${p.margin}%` }} />
                </span>
                <span>
                  ~{p.margin}% gross — {p.label}
                </span>
              </div>
            ))}
          </div>
          <p className="lg-costs-note">{note}</p>
        </div>
      </div>
    </Frame>
  );
}

function Count({ to, run }: { to: number; run: boolean }) {
  const [v, setV] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!run) return;
    if (reduced) return setV(to);
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const u = Math.min(1, (t - t0) / 1400);
      setV(Math.round(to * (1 - Math.pow(1 - u, 3))));
      if (u < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, run, reduced]);
  return <>{v}</>;
}

export function Languages({
  n,
  title,
  foot,
  understands,
  speaks,
  missing,
  body,
}: {
  n?: string;
  title?: string;
  foot?: string;
  understands: number;
  speaks: number;
  missing: string[];
  body: string;
}) {
  const [ref, seen] = useSeen<HTMLDivElement>(0.4);
  return (
    <Frame n={n} title={title} foot={foot}>
      <div ref={ref} className={`lg-lang ${instrumentSerif.variable}`}>
        <div className="lg-lang-n">
          <div>
            <p className="lg-mono">Languages the conversation engine understands</p>
            <b>
              ~<Count to={understands} run={seen} />
            </b>
          </div>
          <div>
            <p className="lg-mono">Languages it can speak back</p>
            <b>
              <Count to={speaks} run={seen} />
            </b>
          </div>
        </div>
        <div className="lg-lang-bar" aria-hidden="true">
          <i style={{ width: seen ? `${(speaks / understands) * 100}%` : 0 }} />
        </div>
        <p className="lg-mono">
          Not in the spoken set —
          {missing.map((m) => (
            <span key={m} className="lg-miss">
              ✕ {m}
            </span>
          ))}
        </p>
        <p className="lg-lang-body">{body}</p>
      </div>
    </Frame>
  );
}

export function Gaps({
  n,
  title,
  foot,
  tests,
  shipped,
  gaps,
}: {
  n?: string;
  title?: string;
  foot?: string;
  tests: { n: number; label: string }[];
  shipped: string[];
  gaps?: { t: string; b: string }[];
}) {
  const [ref, seen] = useSeen<HTMLDivElement>(0.25);
  return (
    <Frame n={n} title={title} foot={foot} wide>
      <div ref={ref} className={`lg-gaps ${instrumentSerif.variable}`}>
        <div className="lg-tests">
          {tests.map((t) => (
            <div key={t.label} className={t.n === 0 ? "zero" : ""}>
              <b>
                <Count to={t.n} run={seen} />
              </b>
              <span className="lg-mono">{t.label}</span>
            </div>
          ))}
        </div>
        <div className={gaps?.length ? "lg-gap-cols" : "lg-gap-cols one"}>
          <div>
            <p className="lg-mono">Shipped and working</p>
            <ul className="lg-ship">
              {shipped.map((s, k) => (
                <li key={s} style={{ ["--k" as string]: k }}>
                  <b>✓</b>
                  {s}
                </li>
              ))}
            </ul>
          </div>
          {gaps?.length ? (
          <div>
            <p className="lg-mono">Known gaps — honestly</p>
            <ul className="lg-gap">
              {gaps.map((g) => (
                <li key={g.t}>
                  <strong>{g.t}</strong>
                  <p>{g.b}</p>
                </li>
              ))}
            </ul>
          </div>
          ) : null}
        </div>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* Pitch deck viewer                                                    */
/* ------------------------------------------------------------------ */

type Slide = { src: string; title: string };
export function Deck({ n, title, foot, slides }: { n?: string; title?: string; foot?: string; slides: Slide[] }) {
  const [ref, on] = useOnScreen<HTMLDivElement>(0.4);
  const reduced = useReducedMotion();
  const [hold, setHold] = useState(false);
  const [i, setI] = useTicker(slides.length, 4200, on && !hold && !reduced);
  const go = useCallback(
    (d: number) => {
      setHold(true);
      setI((v) => (v + d + slides.length) % slides.length);
    },
    [setI, slides.length],
  );
  const touch = useRef<number | null>(null);
  const rail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const r = rail.current;
    const el = r?.children[i] as HTMLElement | undefined;
    if (r && el) r.scrollTo({ left: el.offsetLeft - r.clientWidth / 2 + el.clientWidth / 2, behavior: "smooth" });
  }, [i]);
  return (
    <Frame n={n} title={title} foot={foot} wide className="lg-deck-fig">
      <div ref={ref} className="lg-deck">
        <div
          className="lg-deck-stage"
          tabIndex={0}
          aria-roledescription="carousel"
          aria-label={`${title ?? "Deck"}: slide ${i + 1} of ${slides.length}, ${slides[i].title}`}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(1);
            if (e.key === "ArrowLeft") go(-1);
          }}
          onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touch.current == null) return;
            const dx = e.changedTouches[0].clientX - touch.current;
            if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
            touch.current = null;
          }}
        >
          {slides.map((s, k) =>
            Math.abs(k - i) <= 1 || (i === slides.length - 1 && k === 0) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={s.src} src={s.src} alt={s.title} className={k === i ? "on" : ""} loading="lazy" decoding="async" />
            ) : null,
          )}
          <button type="button" className="lg-deck-nav prev" onClick={() => go(-1)} aria-label="Previous slide">
            ‹
          </button>
          <button type="button" className="lg-deck-nav next" onClick={() => go(1)} aria-label="Next slide">
            ›
          </button>
        </div>
        <div className="lg-deck-meta">
          <span className="lg-mono">
            {String(i + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
          </span>
          <strong>{slides[i].title}</strong>
          <button type="button" className="lg-deck-play" onClick={() => setHold((v) => !v)}>
            {hold ? "▶ Play" : "❚❚ Pause"}
          </button>
        </div>
        <div className="lg-deck-rail" ref={rail}>
          {slides.map((s, k) => (
            <button
              key={s.src}
              type="button"
              className={k === i ? "on" : ""}
              onClick={() => {
                setHold(true);
                setI(k);
              }}
              aria-label={`Slide ${k + 1}: ${s.title}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.src.replace("/deck/", "/deck/t/")} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* Dispatcher for the "fig" block                                       */
/* ------------------------------------------------------------------ */

export type FigBlock = { kind: string; n?: string; title?: string; foot?: string } & Record<string, unknown>;

export function LegacyFig({ fig }: { fig: FigBlock }) {
  // Each figure's own fields come straight from data/projectSections.json.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const p = fig as any;
  switch (fig.kind) {
    case "beats":
      return <Beats beats={p.beats} />;
    case "metrics":
      return <Metrics items={p.items} />;
    case "law":
      return <Law nots={p.nots} statement={p.statement} />;
    case "core":
      return <Core {...p} />;
    case "spec":
      return <Spec {...p} />;
    case "periods":
      return <Periods {...p} />;
    case "excavate":
      return <Excavate {...p} />;
    case "silence":
      return <Silence {...p} />;
    case "tape":
      return <Tape {...p} />;
    case "arch":
      return <Arch {...p} />;
    case "routing":
      return <Routing {...p} />;
    case "pipeline":
      return <Pipeline {...p} />;
    case "swap":
      return <Swap {...p} />;
    case "survives":
      return <Survives {...p} />;
    case "postmortems":
      return <Postmortems {...p} />;
    case "gauntlet":
      return <Gauntlet {...p} />;
    case "costs":
      return <Costs {...p} />;
    case "languages":
      return <Languages {...p} />;
    case "gaps":
      return <Gaps {...p} />;
    case "deck":
      return <Deck {...p} />;
    case "cards":
      return <Illustrated items={p.items} render={(t) => <Rich text={t} />} />;
    default:
      return null;
  }
}
