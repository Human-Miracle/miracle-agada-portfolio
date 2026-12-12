"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Project } from "@/lib/projects";
import { instrumentSerif } from "@/lib/serifFont";
import "./SelectedWorks.css";

type View = "grid" | "list";
const KEY = "sw-view";
const pad = (n: number) => ("0" + n).slice(-2);

function hrefOf(p: Project) {
  return p.linkType === "external" ? p.url || "#" : p.url || `/projects/${p.slug}`;
}

/**
 * "Selected Works": a large heading with the case count, a Grid / List view
 * switch, and either the card grid (passed in) or an index list. In the list,
 * the row under the cursor stays bright, the rest dim, and a still of that
 * case follows the cursor.
 */
export default function SelectedWorks({ projects, grid }: { projects: Project[]; grid: ReactNode }) {
  const [view, setView] = useState<View>("grid");
  const [hover, setHover] = useState<number | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved === "grid" || saved === "list") setView(saved);
  }, []);

  const choose = (v: View) => {
    setView(v);
    setHover(null);
    try {
      localStorage.setItem(KEY, v);
    } catch {}
  };

  // The preview trails the cursor a little (eased), like the cursor itself.
  useEffect(() => {
    if (view !== "list") return;
    const el = previewRef.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let x = window.innerWidth / 2,
      y = window.innerHeight / 2,
      tx = x,
      ty = y,
      raf = 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };
    const tick = () => {
      const k = reduce ? 1 : 0.16;
      x += (tx - x) * k;
      y += (ty - y) * k;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [view]);

  return (
    <section className={`sw ${instrumentSerif.variable}`} aria-labelledby="sw-title">
      <div className="sw-head">
        <h2 id="sw-title" className="sw-title">
          Selected Works<sup>({pad(projects.length)})</sup>
        </h2>
        <div className="sw-controls">
          <span className="sw-label">View</span>
          <ul className="sw-opts" role="radiogroup" aria-label="View">
            {(["grid", "list"] as View[]).map((v) => (
              <li key={v}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={view === v}
                  className={view === v ? "on" : ""}
                  onClick={() => choose(v)}
                >
                  {v === "grid" ? "Grid" : "List"}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="sw-body" key={view}>
        {view === "grid" ? (
          grid
        ) : (
          <>
            <ol className={`sw-list ${hover !== null ? "dim" : ""}`} onMouseLeave={() => setHover(null)}>
              {projects.map((p, i) => {
                const ext = p.linkType === "external";
                const inner = (
                  <>
                    <span className="sw-n">{pad(i + 1)}</span>
                    <span className="sw-name">{p.title}</span>
                    <span className="sw-meta">{p.tag}</span>
                    <span className="sw-meta sw-role">{p.role}</span>
                    <span className="sw-arrow" aria-hidden="true">
                      &#8599;
                    </span>
                  </>
                );
                const common = {
                  className: `sw-row ${hover === i ? "on" : ""}`,
                  "data-cursor": "case-study",
                  onMouseEnter: () => setHover(i),
                  onFocus: () => setHover(i),
                };
                return (
                  <li key={p.slug}>
                    {ext ? (
                      <a href={hrefOf(p)} target="_blank" rel="noopener noreferrer" {...common}>
                        {inner}
                      </a>
                    ) : (
                      <Link href={hrefOf(p)} prefetch={false} {...common}>
                        {inner}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ol>
            <div ref={previewRef} className={`sw-preview ${hover !== null ? "show" : ""}`} aria-hidden="true">
              {projects.map((p, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={p.slug}
                  src={`/projects/${p.slug}/${p.slug}-preview.webp`}
                  alt=""
                  width={720}
                  height={405}
                  loading="lazy"
                  decoding="async"
                  className={hover === i ? "on" : ""}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
