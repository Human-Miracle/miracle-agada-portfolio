"use client";

import { useEffect, useState, type ReactNode } from "react";
import "./PaperArt.css";

/* Shared drawing kit for the site's illustrations: cream torn-paper scraps,
   halftone ink shading and coral-and-brown stripe fans, matching the home
   page's card art. Used by the Legacy case study and the Speaking page. */

export const INK = "#1d1712";
export const PAPER = "#f3ecdf";
export const CORAL = "#d9644a";
export const BROWN = "#6b4433";

/* ---------- small helpers ---------- */

export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A rectangle with torn edges, as an SVG path. */
export function torn(x: number, y: number, w: number, h: number, seed: number, amp = 1.4, step = 5) {
  const r = rng(seed);
  const j = () => (r() - 0.5) * 2 * amp;
  const pts: [number, number][] = [];
  for (let t = 0; t < w; t += step) pts.push([x + t, y + j()]);
  for (let t = 0; t < h; t += step) pts.push([x + w + j(), y + t]);
  for (let t = w; t > 0; t -= step) pts.push([x + t, y + h + j()]);
  for (let t = h; t > 0; t -= step) pts.push([x + j(), y + t]);
  return "M" + pts.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join("L") + "Z";
}

export type Ids = { dots: string; fine: string; fade: string; fadeUp: string; sphere: string; shadow: string };

export function Defs({ ids }: { ids: Ids }) {
  return (
    <defs>
      <pattern id={ids.dots} width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
        <circle cx="1.7" cy="1.7" r="1.05" fill={INK} />
      </pattern>
      <pattern id={ids.fine} width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
        <circle cx="1.2" cy="1.2" r="0.6" fill={INK} />
      </pattern>
      <linearGradient id={`${ids.fade}-g`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.15" />
        <stop offset="1" stopColor="#fff" stopOpacity="0.95" />
      </linearGradient>
      <mask id={ids.fade} maskContentUnits="objectBoundingBox">
        <rect width="1" height="1" fill={`url(#${ids.fade}-g)`} />
      </mask>
      <linearGradient id={`${ids.fadeUp}-g`} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
        <stop offset="1" stopColor="#fff" stopOpacity="0.05" />
      </linearGradient>
      <mask id={ids.fadeUp} maskContentUnits="objectBoundingBox">
        <rect width="1" height="1" fill={`url(#${ids.fadeUp}-g)`} />
      </mask>
      <radialGradient id={`${ids.sphere}-g`} cx="0.38" cy="0.34" r="0.75">
        <stop offset="0" stopColor="#fff" stopOpacity="0" />
        <stop offset="0.55" stopColor="#fff" stopOpacity="0.45" />
        <stop offset="1" stopColor="#fff" stopOpacity="1" />
      </radialGradient>
      <mask id={ids.sphere} maskContentUnits="objectBoundingBox">
        <rect width="1" height="1" fill={`url(#${ids.sphere}-g)`} />
      </mask>
      <filter id={ids.shadow} x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#2a1d12" floodOpacity="0.22" />
      </filter>
    </defs>
  );
}

/** Coral and brown stripes fanning out from a point, like the card art. */
export function Fan({ x, y, r, from, to, n = 9 }: { x: number; y: number; r: number; from: number; to: number; n?: number }) {
  const out: ReactNode[] = [];
  for (let k = 0; k < n; k++) {
    const a0 = ((from + ((to - from) * k) / n) * Math.PI) / 180;
    const a1 = ((from + ((to - from) * (k + 0.55)) / n) * Math.PI) / 180;
    out.push(
      <path
        key={k}
        d={`M${x} ${y}L${x + r * Math.cos(a0)} ${y + r * Math.sin(a0)}L${x + r * Math.cos(a1)} ${y + r * Math.sin(a1)}Z`}
        fill={k % 2 ? BROWN : CORAL}
        opacity={k % 2 ? 0.42 : 0.58}
      />,
    );
  }
  return <g className="la-fan">{out}</g>;
}

/** A torn paper scrap with halftone shading. */
export function Scrap({ ids, x, y, w, h, seed, tone = "fade", children, className }: { ids: Ids; x: number; y: number; w: number; h: number; seed: number; tone?: "fade" | "flat" | "none"; children?: ReactNode; className?: string }) {
  const d = torn(x, y, w, h, seed);
  return (
    <g className={className} filter={`url(#${ids.shadow})`}>
      <path d={d} fill={PAPER} />
      {tone !== "none" && <path d={d} fill={`url(#${ids.fine})`} opacity={tone === "flat" ? 0.16 : 0.32} mask={tone === "fade" ? `url(#${ids.fade})` : undefined} />}
      {children}
    </g>
  );
}

export function Lines({ x, y, w, n, gap = 5 }: { x: number; y: number; w: number; n: number; gap?: number }) {
  return (
    <g stroke={INK} strokeWidth="1.1" strokeLinecap="round" opacity="0.55">
      {Array.from({ length: n }, (_, k) => (
        <line key={k} x1={x} y1={y + k * gap} x2={x + w * (k === n - 1 ? 0.6 : 0.92 - (k % 3) * 0.08)} y2={y + k * gap} />
      ))}
    </g>
  );
}

export function Mono({ x, y, children, size = 7, fill = INK, anchor = "start", o = 0.75 }: { x: number; y: number; children: ReactNode; size?: number; fill?: string; anchor?: "start" | "middle" | "end"; o?: number }) {
  return (
    <text x={x} y={y} className="la-mono" fontSize={size} fill={fill} textAnchor={anchor} opacity={o}>
      {children}
    </text>
  );
}

export function Serif({ x, y, children, size = 13, fill = INK, anchor = "start" }: { x: number; y: number; children: ReactNode; size?: number; fill?: string; anchor?: "start" | "middle" | "end" }) {
  return (
    <text x={x} y={y} className="la-serif" fontSize={size} fill={fill} textAnchor={anchor}>
      {children}
    </text>
  );
}

export function useStep(n: number, ms: number, run: boolean) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setI(n - 1);
    const t = setInterval(() => setI((v) => (v + 1) % n), ms);
    return () => clearInterval(t);
  }, [n, ms, run]);
  return i;
}
