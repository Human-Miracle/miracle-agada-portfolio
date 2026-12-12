"use client";

import { useEffect, useRef, useState } from "react";
import { instrumentSerif } from "@/lib/serifFont";
import "./CaseBlocks.css";

/** Adds `in` once the element scrolls into view, for one-shot reveals. */
function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) return setShown(true);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, shown] as const;
}

export type CardItem = { title?: string; body: string };

/** Two-up note cards: pain points ("pain") or user segments ("segment"). */
export function NoteCards({
  items,
  variant = "pain",
  heading,
}: {
  items: CardItem[];
  variant?: "pain" | "segment" | "question";
  heading?: string;
}) {
  const [ref, shown] = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className={`cb-cards cb-${variant} ${instrumentSerif.variable} ${shown ? "in" : ""}`}>
      {heading && <p className="cb-kicker">{heading}</p>}
      <div className="cb-cards-grid">
        {items.map((c, k) => (
          <article key={k} className="cb-card" style={{ transitionDelay: `${k * 120}ms` }}>
            {variant === "pain" ? (
              <span className="cb-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            ) : (
              <span className="cb-index" aria-hidden="true">
                {variant === "question" ? "Q" : ""}
                {String(k + 1).padStart(2, "0")}
              </span>
            )}
            {c.title && <h3 className="cb-card-title">{c.title}</h3>}
            <p className="cb-card-body">{c.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

export type JourneyRow = { label: string; steps: string[] };

/** Onboarding paths drawn as connected steps that light up in order. */
export function Journey({ rows }: { rows: JourneyRow[] }) {
  const [ref, shown] = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className={`cb-journey media-wide ${shown ? "in" : ""}`}>
      {rows.map((r, ri) => (
        <div key={r.label} className="cb-jrow">
          <p className="cb-kicker">{r.label}</p>
          <ol>
            {r.steps.map((s, k) => (
              <li
                key={s}
                style={{ transitionDelay: `${ri * 500 + k * 160}ms` }}
              >
                <span className="cb-step-n">{String(k + 1).padStart(2, "0")}</span>
                <span className="cb-step-t">{s}</span>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

export type Stat = { value: string; label: string };

/** Outcome figures; numbers count up the first time they are seen. */
export function Stats({ items }: { items: Stat[] }) {
  const [ref, shown] = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className={`cb-stats ${instrumentSerif.variable} ${shown ? "in" : ""}`}>
      {items.map((s) => (
        <div key={s.label} className="cb-stat">
          <CountUp value={s.value} run={shown} />
          <p className="cb-stat-label">{s.label}</p>
        </div>
      ))}
    </div>
  );
}

function CountUp({ value, run }: { value: string; run: boolean }) {
  const m = value.match(/^(\D*)(\d+)(.*)$/);
  const [n, setN] = useState(m ? 0 : null);
  useEffect(() => {
    if (!m || !run) return;
    const target = Number(m[2]);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(target);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const u = Math.min(1, (t - t0) / 1200);
      setN(Math.round(target * (1 - Math.pow(1 - u, 3))));
      if (u < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, value]);
  return (
    <span className="cb-stat-value" aria-label={value}>
      {m ? `${m[1]}${n}${m[3]}` : value}
    </span>
  );
}

/** An outbound text link in the body copy. */
export function TextLink({ href, label }: { href: string; label: string }) {
  return (
    <p>
      <a className="cb-link" href={href} target="_blank" rel="noopener noreferrer">
        {label} <span aria-hidden="true">↗</span>
      </a>
    </p>
  );
}

export type Persona = {
  name: string;
  meta: string;
  role: string;
  body: string;
  img: string;
};

/** User personas: portrait, who they are, and what they need. */
export function Personas({ items }: { items: Persona[] }) {
  const [ref, shown] = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className={`cb-personas ${instrumentSerif.variable} ${shown ? "in" : ""}`}>
      {items.map((p, k) => (
        <article key={p.name} className="cb-persona" style={{ transitionDelay: `${k * 150}ms` }}>
          <header>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.img} alt="" width={72} height={72} loading="lazy" />
            <div>
              <p className="cb-persona-role">{p.role}</p>
              <h3 className="cb-persona-name">{p.name}</h3>
              <p className="cb-persona-meta">{p.meta}</p>
            </div>
          </header>
          <p className="cb-persona-body">{p.body}</p>
        </article>
      ))}
    </div>
  );
}

export type Shot = { src: string; alt?: string; caption?: string };

/** A mosaic of photos; the first one runs tall on the left. */
export function Gallery({ items, caption }: { items: Shot[]; caption?: string }) {
  const [ref, shown] = useReveal<HTMLDivElement>();
  return (
    <figure ref={ref} className={`cb-gallery media-wide ${shown ? "in" : ""}`}>
      <div className={`cb-gallery-grid n${items.length}`}>
        {items.map((s, k) => (
          <div key={s.src} className="cb-shot" style={{ transitionDelay: `${k * 90}ms` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.src} alt={s.alt || ""} loading="lazy" decoding="async" />
            {s.caption && <span>{s.caption}</span>}
          </div>
        ))}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/** Phone screens drifting past in an endless row; hover to pause. */
export function PhoneRail({ items, caption }: { items: Shot[]; caption?: string }) {
  const [ref, shown] = useReveal<HTMLDivElement>();
  const loop = [...items, ...items];
  return (
    <figure ref={ref} className={`cb-rail media-wide ${shown ? "in" : ""}`}>
      <div className="cb-rail-mask">
        <div className="cb-rail-track" style={{ animationDuration: `${items.length * 5}s` }}>
          {loop.map((s, k) => (
            <div key={k} className="cb-rail-item" aria-hidden={k >= items.length}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.src} alt={k < items.length ? s.alt || "" : ""} loading="lazy" decoding="async" />
              {s.caption && <span>{s.caption}</span>}
            </div>
          ))}
        </div>
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/** A long web page in a browser window that scrolls itself while on screen. */
export function SiteScroll({
  src,
  url,
  caption,
  alt,
  ratio,
}: {
  src: string;
  url: string;
  caption?: string;
  alt?: string;
  /** The page image's height divided by its width. */
  ratio: number;
}) {
  const [ref, shown] = useReveal<HTMLElement>();
  return (
    <figure ref={ref} className={`cb-site media-wide ${shown ? "in" : ""}`}>
      <div className="cb-site-frame">
        <div className="cb-site-bar" aria-hidden="true">
          <i />
          <i />
          <i />
          <span>{url}</span>
        </div>
        <div className="cb-site-view" style={{ ["--img-r" as string]: ratio }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={alt || ""} loading="lazy" decoding="async" />
        </div>
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

export type ProcessStep = { title: string; body: string };

/** A numbered process, laid out as a row of stages that fill in left to right. */
export function Process({ items }: { items: ProcessStep[] }) {
  const [ref, shown] = useReveal<HTMLOListElement>();
  return (
    <ol ref={ref} className={`cb-process media-wide ${instrumentSerif.variable} ${shown ? "in" : ""}`}>
      {items.map((s, k) => (
        <li key={s.title} style={{ transitionDelay: `${k * 140}ms` }}>
          <span className="cb-process-n">{String(k + 1).padStart(2, "0")}</span>
          <h3 className="cb-process-t">{s.title}</h3>
          <p className="cb-process-b">{s.body}</p>
        </li>
      ))}
    </ol>
  );
}

/** Goals as a checked list. */
export function Checklist({ items, heading }: { items: string[]; heading?: string }) {
  const [ref, shown] = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className={`cb-check ${shown ? "in" : ""}`}>
      {heading && <p className="cb-kicker">{heading}</p>}
      <ul>
        {items.map((t, k) => (
          <li key={t} style={{ transitionDelay: `${k * 110}ms` }}>
            <span aria-hidden="true" />
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}
