"use client";

import { useEffect, useRef, useState } from "react";
import "./CustomCursor.css";

/*
 * Reticle cursor: a dot at the pointer inside four corner brackets.
 * - The brackets trail the pointer with easing.
 * - Over a small link or button they spring out to frame it.
 * - Over anything tagged with data-cursor (cards, media, email) or
 *   data-cursor-text, they frame a short label instead.
 * Fine pointers only; touch screens keep the system behaviour.
 */

const ABOUT_LABELS: Record<string, string> = {
  about1: "This is me!",
  about2: "Performative zine searching",
  about3: "Sharing designs",
  about4: "Hacking!",
  about5: "Building design communities",
  about6: "Horsing around",
  about7: "Dancing <3",
  about8: "Teaching dance",
  about9: "Dance battling",
  about10: "Adventuring",
  about11: "Matcha maxxing",
  about12: "Hiking :)",
};

const LABELS: Record<string, string> = {
  "case-study": "View case study ↗",
  overview: "View overview ↗",
  video: "View video ↗",
  devpost: "View on Devpost ↗",
  blog: "View blog ↗",
  github: "View on GitHub ↗",
  twitter: "View post ↗",
  site: "View website ↗",
  "coming-soon": "Coming soon",
  email: "Copy email",
};

const SNAP =
  'a, button, [role="button"], [role="radio"], [role="link"], [role="tab"], label, input, select, textarea, summary, [data-cursor="pointer"]';
const BOX = 28; // idle reticle size
const PAD = 6; // breathing room when framing an element

type Mode = "idle" | "snap" | "label";

function labelFor(t: Element): string | null {
  const textEl = t.closest("[data-cursor-text]");
  if (textEl) {
    const txt = textEl.getAttribute("data-cursor-text") || "";
    return txt === "Open" ? "Open ↗" : txt;
  }
  const el = t.closest("[data-cursor]");
  const key = el?.getAttribute("data-cursor");
  if (!key || key === "pointer") return null;
  if (/^about\d+$/.test(key)) return ABOUT_LABELS[key] ?? "Peek closer";
  return LABELS[key] ?? null;
}

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const set = () => setEnabled(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const root = rootRef.current!,
      dot = dotRef.current!,
      box = boxRef.current!,
      label = labelRef.current!;
    document.documentElement.classList.add("has-cc");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let px = -100,
      py = -100; // pointer
    // current and target box (x, y = centre)
    const cur = { x: -100, y: -100, w: BOX, h: BOX };
    const tgt = { ...cur };
    let mode: Mode = "idle";
    let snapEl: Element | null = null;
    let labelText = "";
    let pressed = false;
    let seen = false;
    let copiedUntil = 0;
    let raf = 0;

    const setMode = (m: Mode) => {
      if (m === mode) return;
      mode = m;
      root.dataset.mode = m;
    };

    const resolve = (t: EventTarget | null) => {
      const el = t instanceof Element ? t : null;
      if (!el) {
        setMode("idle");
        snapEl = null;
        return;
      }
      const lbl = labelFor(el);
      if (lbl) {
        const isEmail = !!el.closest('[data-cursor="email"]');
        const text = isEmail && Date.now() < copiedUntil ? "Email copied!" : lbl;
        if (text !== labelText) {
          labelText = text;
          label.textContent = text;
        }
        snapEl = null;
        setMode("label");
        return;
      }
      const s = el.closest(SNAP);
      if (s) {
        const r = s.getBoundingClientRect();
        if (r.width <= 560 && r.height <= 150) {
          snapEl = s;
          setMode("snap");
          return;
        }
      }
      snapEl = null;
      setMode("idle");
    };

    const onMove = (e: MouseEvent) => {
      px = e.clientX;
      py = e.clientY;
      if (!seen) {
        seen = true;
        cur.x = px;
        cur.y = py;
        root.dataset.on = "1";
      }
      resolve(e.target);
    };
    const onOver = (e: MouseEvent) => resolve(e.target);
    const onDown = () => {
      pressed = true;
      root.dataset.down = "1";
    };
    const onUp = () => {
      pressed = false;
      delete root.dataset.down;
    };
    const onLeaveWin = (e: MouseEvent) => {
      if (!e.relatedTarget) delete root.dataset.on;
    };
    const onEnterWin = () => {
      if (seen) root.dataset.on = "1";
    };
    const onClick = (e: MouseEvent) => {
      const t = e.target as Element | null;
      if (t?.closest?.('[data-cursor="email"]')) {
        copiedUntil = Date.now() + 3000;
        labelText = "Email copied!";
        label.textContent = labelText;
      }
    };
    const onScroll = () => {
      // Content moved under a still pointer: re-check what it is over.
      resolve(document.elementFromPoint(px, py));
    };

    const tick = () => {
      if (mode === "snap" && snapEl && snapEl.isConnected) {
        const r = snapEl.getBoundingClientRect();
        tgt.x = r.left + r.width / 2;
        tgt.y = r.top + r.height / 2;
        tgt.w = r.width + PAD * 2;
        tgt.h = r.height + PAD * 2;
      } else if (mode === "label") {
        tgt.x = px;
        tgt.y = py;
        tgt.w = label.offsetWidth + 22;
        tgt.h = label.offsetHeight + 14;
      } else {
        tgt.x = px;
        tgt.y = py;
        tgt.w = BOX;
        tgt.h = BOX;
      }
      if (pressed) {
        tgt.w *= 0.86;
        tgt.h *= 0.86;
      }
      const k = reduce ? 1 : mode === "snap" ? 0.24 : 0.2;
      cur.x += (tgt.x - cur.x) * k;
      cur.y += (tgt.y - cur.y) * k;
      cur.w += (tgt.w - cur.w) * k;
      cur.h += (tgt.h - cur.h) * k;
      box.style.transform = `translate3d(${cur.x - cur.w / 2}px, ${cur.y - cur.h / 2}px, 0)`;
      box.style.width = cur.w + "px";
      box.style.height = cur.h + "px";
      dot.style.transform = `translate3d(${px}px, ${py}px, 0)`;
      raf = requestAnimationFrame(tick);
    };

    document.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseover", onOver, { passive: true });
    document.addEventListener("mousedown", onDown);
    document.addEventListener("mouseup", onUp);
    document.addEventListener("mouseout", onLeaveWin);
    document.addEventListener("mouseenter", onEnterWin);
    document.addEventListener("click", onClick, true);
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("has-cc");
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("mouseup", onUp);
      document.removeEventListener("mouseout", onLeaveWin);
      document.removeEventListener("mouseenter", onEnterWin);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("scroll", onScroll, { capture: true });
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={rootRef} className="cc" data-mode="idle" aria-hidden="true">
      <div ref={boxRef} className="cc-box">
        <i className="tl" />
        <i className="tr" />
        <i className="bl" />
        <i className="br" />
        <span ref={labelRef} className="cc-label" />
      </div>
      <div ref={dotRef} className="cc-dot" />
    </div>
  );
}
