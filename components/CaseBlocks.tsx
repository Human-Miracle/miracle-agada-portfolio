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
  variant?: "pain" | "segment";
  heading?: string;
}) {
  const [ref, shown] = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className={`cb-cards cb-${variant} ${shown ? "in" : ""}`}>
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
