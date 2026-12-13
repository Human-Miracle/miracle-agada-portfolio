"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { instrumentSerif } from "@/lib/serifFont";

/* Illustrated decision cards for the Legacy case study. The drawings follow
   the home page's card art: cream torn-paper scraps, halftone shading in ink,
   and Legacy's coral-and-brown stripes. Everything is SVG drawn here, and it
   only moves while the card is on screen. */

const INK = "#1d1712";
const PAPER = "#f3ecdf";
const CORAL = "#d9644a";
const BROWN = "#6b4433";

/* ---------- small helpers ---------- */

function rng(seed: number) {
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
function torn(x: number, y: number, w: number, h: number, seed: number, amp = 1.4, step = 5) {
  const r = rng(seed);
  const j = () => (r() - 0.5) * 2 * amp;
  const pts: [number, number][] = [];
  for (let t = 0; t < w; t += step) pts.push([x + t, y + j()]);
  for (let t = 0; t < h; t += step) pts.push([x + w + j(), y + t]);
  for (let t = w; t > 0; t -= step) pts.push([x + t, y + h + j()]);
  for (let t = h; t > 0; t -= step) pts.push([x + j(), y + t]);
  return "M" + pts.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join("L") + "Z";
}

type Ids = { dots: string; fine: string; fade: string; fadeUp: string; sphere: string; shadow: string };

function Defs({ ids }: { ids: Ids }) {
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
function Fan({ x, y, r, from, to, n = 9 }: { x: number; y: number; r: number; from: number; to: number; n?: number }) {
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
function Scrap({ ids, x, y, w, h, seed, tone = "fade", children, className }: { ids: Ids; x: number; y: number; w: number; h: number; seed: number; tone?: "fade" | "flat" | "none"; children?: ReactNode; className?: string }) {
  const d = torn(x, y, w, h, seed);
  return (
    <g className={className} filter={`url(#${ids.shadow})`}>
      <path d={d} fill={PAPER} />
      {tone !== "none" && <path d={d} fill={`url(#${ids.fine})`} opacity={tone === "flat" ? 0.16 : 0.32} mask={tone === "fade" ? `url(#${ids.fade})` : undefined} />}
      {children}
    </g>
  );
}

function Lines({ x, y, w, n, gap = 5 }: { x: number; y: number; w: number; n: number; gap?: number }) {
  return (
    <g stroke={INK} strokeWidth="1.1" strokeLinecap="round" opacity="0.55">
      {Array.from({ length: n }, (_, k) => (
        <line key={k} x1={x} y1={y + k * gap} x2={x + w * (k === n - 1 ? 0.6 : 0.92 - (k % 3) * 0.08)} y2={y + k * gap} />
      ))}
    </g>
  );
}

function Mono({ x, y, children, size = 7, fill = INK, anchor = "start", o = 0.75 }: { x: number; y: number; children: ReactNode; size?: number; fill?: string; anchor?: "start" | "middle" | "end"; o?: number }) {
  return (
    <text x={x} y={y} className="la-mono" fontSize={size} fill={fill} textAnchor={anchor} opacity={o}>
      {children}
    </text>
  );
}

function Serif({ x, y, children, size = 13, fill = INK, anchor = "start" }: { x: number; y: number; children: ReactNode; size?: number; fill?: string; anchor?: "start" | "middle" | "end" }) {
  return (
    <text x={x} y={y} className="la-serif" fontSize={size} fill={fill} textAnchor={anchor}>
      {children}
    </text>
  );
}

function useStep(n: number, ms: number, run: boolean) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setI(n - 1);
    const t = setInterval(() => setI((v) => (v + 1) % n), ms);
    return () => clearInterval(t);
  }, [n, ms, run]);
  return i;
}

/* ---------- the drawings ---------- */

/** 01: nine story cards gather into one conversation card. */
function OneCard({ ids, on }: { ids: Ids; on: boolean }) {
  const step = useStep(2, 2600, on);
  const gathered = step === 1;
  const spots: [number, number, number][] = [
    [22, 26, -9], [70, 16, 6], [120, 24, -4], [170, 18, 8], [30, 78, 7], [84, 70, -6], [140, 80, 5], [186, 70, -8], [96, 122, 4],
  ];
  return (
    <>
      <Fan x={120} y={96} r={120} from={200} to={340} n={11} />
      {spots.map(([x, y, rot], k) => (
        <g
          key={k}
          className="la-move"
          style={{
            transform: gathered ? `translate(${78 - x + k * 1.2}px, ${48 - y - k * 1.6}px) rotate(${(k - 4) * 1.2}deg)` : `rotate(${rot}deg)`,
            transitionDelay: `${(gathered ? k : 8 - k) * 45}ms`,
          }}
        >
          <Scrap ids={ids} x={x} y={y} w={46} h={34} seed={k + 3} tone={k % 3 ? "fade" : "flat"}>
            <Lines x={x + 6} y={y + 10} w={32} n={3} />
          </Scrap>
        </g>
      ))}
      <g className="la-label" style={{ opacity: gathered ? 1 : 0 }}>
        <Scrap ids={ids} x={60} y={112} w={122} h={44} seed={41} tone="none">
          <Serif x={121} y={131} size={12.5} anchor="middle">
            the time I talked
          </Serif>
          <Serif x={121} y={146} size={12.5} anchor="middle">
            about Lagos
          </Serif>
        </Scrap>
      </g>
      <Mono x={12} y={172} size={7.5} o={0.6}>
        {gathered ? "1 conversation · 9 stories inside" : "1 conversation = 9 cards?"}
      </Mono>
    </>
  );
}

/** 02: tokens and seconds pour into an hourglass that reads in minutes. */
function StoryHours({ ids, on }: { ids: Ids; on: boolean }) {
  const chips = ["tok 1,284", "$0.0031", "412 s", "tok 6,920", "0.8 s TTS", "$0.012"];
  return (
    <>
      <Fan x={168} y={88} r={78} from={-70} to={70} n={11} />
      {chips.map((c, k) => (
        <g key={c} className={`la-drift ${on ? "run" : ""}`} style={{ animationDelay: `${k * 0.55}s` }}>
          <Scrap ids={ids} x={8 + (k % 2) * 12} y={22 + k * 22} w={58} h={16} seed={k + 60} tone="flat">
            <Mono x={14 + (k % 2) * 12} y={33 + k * 22} size={7}>
              {c}
            </Mono>
          </Scrap>
        </g>
      ))}
      <g filter={`url(#${ids.shadow})`}>
        <rect x={130} y={30} width={76} height={6} rx={2} fill={BROWN} />
        <rect x={130} y={140} width={76} height={6} rx={2} fill={BROWN} />
        <path d="M138 36 L198 36 L174 88 L198 140 L138 140 L162 88 Z" fill={PAPER} stroke={INK} strokeWidth="1.2" />
        <path d="M138 36 L198 36 L174 88 L198 140 L138 140 L162 88 Z" fill={`url(#${ids.dots})`} opacity="0.35" mask={`url(#${ids.fade})`} />
        <path className={`la-sand-top ${on ? "run" : ""}`} d="M146 46 L190 46 L170 84 L166 84 Z" fill={CORAL} />
        <path className={`la-sand-bot ${on ? "run" : ""}`} d="M146 138 L190 138 L168 112 Z" fill={CORAL} />
        <line className={`la-stream ${on ? "run" : ""}`} x1="168" y1="86" x2="168" y2="132" stroke={CORAL} strokeWidth="1.4" strokeDasharray="2 3" />
      </g>
      <Serif x={168} y={168} size={15} anchor="middle">
        42 story minutes left
      </Serif>
    </>
  );
}

/** 03: narration only exists after the play button is pressed, then it is kept. */
function OnDemand({ ids, on }: { ids: Ids; on: boolean }) {
  const step = useStep(3, 1900, on);
  const labels = ["Tap to narrate", "Narrating…", "Cached · plays instantly"];
  return (
    <>
      <Fan x={120} y={80} r={96} from={150} to={390} n={16} />
      <g filter={`url(#${ids.shadow})`}>
        <circle cx={120} cy={80} r={46} fill={PAPER} />
        <circle cx={120} cy={80} r={46} fill={`url(#${ids.dots})`} opacity="0.55" mask={`url(#${ids.sphere})`} />
        <circle cx={120} cy={80} r={46} fill="none" stroke={INK} strokeWidth="1.2" />
        <path d="M110 62 L140 80 L110 98 Z" fill={step === 0 ? INK : CORAL} style={{ transition: "fill .4s" }} />
      </g>
      <g className="la-bars">
        {Array.from({ length: 22 }, (_, k) => {
          const h = 6 + ((k * 37) % 19);
          return (
            <rect
              key={k}
              x={54 + k * 6}
              y={146 - h / 2}
              width={3}
              height={h}
              rx={1.5}
              fill={step === 2 ? INK : CORAL}
              style={{ transform: `scaleY(${step === 0 ? 0.08 : 1})`, transformOrigin: `${55.5 + k * 6}px 146px`, transition: `transform .35s ${step === 1 ? k * 40 : 0}ms, fill .4s` }}
            />
          );
        })}
      </g>
      <g className="la-stamp" style={{ opacity: step === 2 ? 1 : 0, transform: step === 2 ? "rotate(-10deg) scale(1)" : "rotate(-10deg) scale(1.3)" }}>
        <rect x={160} y={28} width={62} height={22} rx={3} fill="none" stroke={CORAL} strokeWidth="1.6" />
        <Mono x={191} y={42.5} size={8} fill={CORAL} anchor="middle" o={1}>
          CACHED
        </Mono>
      </g>
      <Mono x={120} y={176} size={7.5} anchor="middle" o={0.65}>
        {labels[step]}
      </Mono>
    </>
  );
}

/** 04: your voice leaves with you; the AI narration stays a service. */
function WhoOwns({ ids, on }: { ids: Ids; on: boolean }) {
  return (
    <>
      <Fan x={120} y={186} r={118} from={-160} to={-20} n={12} />
      <Scrap ids={ids} x={14} y={22} w={100} h={118} seed={77}>
        <Mono x={22} y={36} size={7}>
          YOUR VOICE
        </Mono>
        <g stroke={INK} strokeWidth="2" strokeLinecap="round">
          {Array.from({ length: 13 }, (_, k) => {
            const h = 6 + ((k * 29) % 26);
            return <line key={k} x1={26 + k * 6} y1={72 - h / 2} x2={26 + k * 6} y2={72 + h / 2} />;
          })}
        </g>
        <g className={`la-bob ${on ? "run" : ""}`}>
          <circle cx={64} cy={112} r={14} fill={CORAL} />
          <path d="M64 104 V118 M58 113 L64 119 L70 113" stroke={PAPER} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <Mono x={64} y={136} size={6.5} anchor="middle">
          Download, any time
        </Mono>
      </Scrap>
      <Scrap ids={ids} x={126} y={30} w={100} h={118} seed={78} tone="flat">
        <Mono x={134} y={44} size={7}>
          AI NARRATION
        </Mono>
        <path d="M152 86 a24 24 0 0 1 48 0" fill="none" stroke={INK} strokeWidth="3" />
        <rect x={146} y={82} width={12} height={22} rx={4} fill={`url(#${ids.dots})`} stroke={INK} strokeWidth="1.2" />
        <rect x={194} y={82} width={12} height={22} rx={4} fill={`url(#${ids.dots})`} stroke={INK} strokeWidth="1.2" />
        <rect x={168} y={110} width={16} height={12} rx={2} fill={BROWN} />
        <path d="M171 110 v-4 a5 5 0 0 1 10 0 v4" fill="none" stroke={BROWN} strokeWidth="1.8" />
        <Mono x={176} y={142} size={6.5} anchor="middle">
          Listen only
        </Mono>
      </Scrap>
    </>
  );
}

/** 05: the user's life periods stay put while the model's topics shuffle below. */
function Periods({ ids, on }: { ids: Ids; on: boolean }) {
  const periods = ["Early years", "Building my life", "Reflections"];
  const topics = ["family .92", "business .87", "faith .81", "marriage .74", "military .63"];
  return (
    <>
      <Fan x={240} y={0} r={60} from={90} to={180} n={7} />
      {periods.map((p, k) => (
        <Scrap key={p} ids={ids} x={18 + k * 10} y={14 + k * 30} w={150} h={26} seed={90 + k} tone="none">
          <rect x={18 + k * 10} y={14 + k * 30} width={5} height={26} fill={k === 1 ? CORAL : BROWN} />
          <Serif x={30 + k * 10} y={31 + k * 30} size={12.5}>
            {p}
          </Serif>
        </Scrap>
      ))}
      <line x1={10} y1={112} x2={230} y2={112} stroke={CORAL} strokeWidth="1.2" strokeDasharray="4 3" />
      <Mono x={12} y={106} size={6.5} fill={CORAL} o={1}>
        THE MODEL STAYS BELOW THIS LINE
      </Mono>
      {topics.map((t, k) => (
        <g key={t} className={`la-shuffle ${on ? "run" : ""}`} style={{ animationDelay: `${-k * 1.3}s` }} opacity={0.72}>
          <rect x={12 + (k % 3) * 74} y={124 + Math.floor(k / 3) * 24} width={66} height={16} rx={8} fill={PAPER} stroke={INK} strokeWidth="0.8" strokeDasharray="2 2" />
          <Mono x={45 + (k % 3) * 74} y={134.5 + Math.floor(k / 3) * 24} size={6.5} anchor="middle">
            {t}
          </Mono>
        </g>
      ))}
    </>
  );
}

/** Pivot 1: three stitched services collapse into one live call. */
function OneModel({ ids, on }: { ids: Ids; on: boolean }) {
  const step = useStep(2, 2600, on);
  const after = step === 1;
  const parts = ["Speech-to-text", "GPT-4.1 Mini", "Azure Speech"];
  return (
    <>
      <Fan x={120} y={182} r={104} from={-150} to={-30} n={12} />
      {parts.map((p, k) => (
        <g key={p} className="la-move" style={{ transform: after ? `translate(${(1 - k) * 66}px, 64px) scale(0.6)` : "none", opacity: after ? 0 : 1 }}>
          <Scrap ids={ids} x={10 + k * 76} y={22} w={68} h={34} seed={120 + k}>
            <Mono x={44 + k * 76} y={42} size={6.8} anchor="middle">
              {p}
            </Mono>
          </Scrap>
          {k < 2 && <path d={`M${79 + k * 76} 39 h6`} stroke={INK} strokeWidth="1.2" />}
          <Mono x={44 + k * 76} y={70} size={6.5} anchor="middle" fill={CORAL} o={1}>
            + latency
          </Mono>
        </g>
      ))}
      <g className="la-label" style={{ opacity: after ? 1 : 0.18 }}>
        <Scrap ids={ids} x={26} y={92} w={188} h={54} seed={130} tone="none">
          <circle cx={52} cy={119} r={15} fill={CORAL} />
          <path d="M45 113 c2 -3 5 -3 6 0 l-1 3 c2 3 4 5 7 7 l3 -1 c3 1 3 4 0 6 c-6 3 -17 -8 -15 -15z" fill={PAPER} />
          <Serif x={76} y={115} size={13}>
            Gemini Live
          </Serif>
          <Mono x={76} y={130} size={6.5}>
            speech in · speech out · barge-in
          </Mono>
        </Scrap>
      </g>
      <Mono x={120} y={12} size={7.5} anchor="middle" o={0.65}>
        {after ? "one model, a natural phone call" : "three services: a walkie-talkie"}
      </Mono>
    </>
  );
}

/** Pivot 2: the account that never provisioned, and the key that was already there. */
function KeyInHand({ ids, on }: { ids: Ids; on: boolean }) {
  return (
    <>
      <Fan x={0} y={180} r={78} from={-90} to={0} n={8} />
      {[0, 1, 2].map((k) => (
        <Scrap key={k} ids={ids} x={14 + k * 6} y={20 + k * 8} w={92} h={56} seed={150 + k} tone="flat" className="la-rej">
          {k === 2 && (
            <>
              <Mono x={26 + k * 6} y={44 + k * 8} size={7.5}>
                AZURE SPEECH
              </Mono>
              <g transform={`rotate(-12 ${60 + k * 6} ${58 + k * 8})`}>
                <rect x={26 + k * 6} y={50 + k * 8} width={72} height={16} rx={2} fill="none" stroke={CORAL} strokeWidth="1.4" />
                <Mono x={62 + k * 6} y={61 + k * 8} size={6.2} anchor="middle" fill={CORAL} o={1}>
                  NOT PROVISIONED
                </Mono>
              </g>
            </>
          )}
        </Scrap>
      ))}
      <g className={`la-swing ${on ? "run" : ""}`}>
        <line x1={176} y1={10} x2={176} y2={40} stroke={BROWN} strokeWidth="1.2" />
        <Scrap ids={ids} x={136} y={40} w={82} h={40} seed={160} tone="none">
          <circle cx={148} cy={60} r={4} fill="none" stroke={INK} strokeWidth="1.2" />
          <Mono x={158} y={57} size={7}>
            OPENAI TTS
          </Mono>
          <Mono x={158} y={70} size={6} o={0.55}>
            in Secret Manager
          </Mono>
        </Scrap>
        <g filter={`url(#${ids.shadow})`}>
          <circle cx={170} cy={112} r={18} fill={PAPER} stroke={INK} strokeWidth="1.2" />
          <circle cx={170} cy={112} r={18} fill={`url(#${ids.dots})`} opacity="0.5" mask={`url(#${ids.sphere})`} />
          <circle cx={170} cy={112} r={6} fill={PAPER} stroke={INK} strokeWidth="1.2" />
          <rect x={186} y={108} width={40} height={8} fill={CORAL} />
          <rect x={212} y={116} width={5} height={9} fill={CORAL} />
          <rect x={220} y={116} width={5} height={6} fill={CORAL} />
        </g>
      </g>
      <Mono x={232} y={158} size={7} anchor="end" o={0.65}>
        a dependency you can&rsquo;t provision
      </Mono>
      <Mono x={232} y={169} size={7} anchor="end" o={0.65}>
        is a dependency you don&rsquo;t have
      </Mono>
    </>
  );
}

/** Pivot 3: the broken SDK link, bypassed by a direct, signed POST. */
function DirectPost({ ids, on }: { ids: Ids; on: boolean }) {
  return (
    <>
      <Fan x={240} y={0} r={58} from={90} to={180} n={7} />
      <Scrap ids={ids} x={10} y={70} w={58} h={44} seed={170}>
        <Mono x={39} y={89} size={7} anchor="middle">
          FLUTTER
        </Mono>
        <Mono x={39} y={101} size={7} anchor="middle">
          APP
        </Mono>
      </Scrap>
      <Scrap ids={ids} x={172} y={70} w={60} h={44} seed={171}>
        <Mono x={202} y={89} size={7} anchor="middle">
          CLOUD
        </Mono>
        <Mono x={202} y={101} size={7} anchor="middle">
          FUNCTION
        </Mono>
      </Scrap>
      <g opacity="0.55">
        <path d="M70 40 Q 96 22 104 34" fill="none" stroke={INK} strokeWidth="1.2" strokeDasharray="3 3" />
        <path d="M170 40 Q 144 22 136 34" fill="none" stroke={INK} strokeWidth="1.2" strokeDasharray="3 3" />
        <rect x={98} y={30} width={18} height={10} rx={5} fill="none" stroke={INK} strokeWidth="2" transform="rotate(-18 107 35)" />
        <rect x={124} y={30} width={18} height={10} rx={5} fill="none" stroke={INK} strokeWidth="2" transform="rotate(18 133 35)" />
        <path d="M118 22 l2 -6 M121 26 l6 -3 M115 26 l-5 -4" stroke={CORAL} strokeWidth="1.4" strokeLinecap="round" />
        <Mono x={120} y={56} size={6.5} anchor="middle" fill={INK}>
          callable SDK · broken
        </Mono>
      </g>
      <line x1={70} y1={92} x2={170} y2={92} stroke={INK} strokeWidth="1.2" strokeDasharray="3 3" />
      <g className={`la-send ${on ? "run" : ""}`}>
        <g filter={`url(#${ids.shadow})`}>
          <rect x={78} y={82} width={30} height={20} fill={PAPER} stroke={INK} strokeWidth="1" />
          <path d="M78 82 L93 94 L108 82" fill="none" stroke={INK} strokeWidth="1" />
          <circle cx={93} cy={96} r={3.2} fill={CORAL} />
        </g>
      </g>
      <Mono x={120} y={128} size={7} anchor="middle">
        POST /fn · Bearer ID token
      </Mono>
      <Mono x={120} y={170} size={7.5} anchor="middle" o={0.65}>
        same security, same server code
      </Mono>
    </>
  );
}

const ART: Record<string, (p: { ids: Ids; on: boolean }) => ReactNode> = {
  "one-card": OneCard,
  "story-hours": StoryHours,
  "on-demand": OnDemand,
  "who-owns": WhoOwns,
  periods: Periods,
  "one-model": OneModel,
  "key-in-hand": KeyInHand,
  "direct-post": DirectPost,
};

function Art({ name, label, on }: { name: string; label: string; on: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ids: Ids = { dots: `${uid}d`, fine: `${uid}f`, fade: `${uid}a`, fadeUp: `${uid}u`, sphere: `${uid}s`, shadow: `${uid}h` };
  const Draw = ART[name];
  if (!Draw) return null;
  return (
    <svg viewBox="0 0 240 180" role="img" aria-label={label} className="la-svg">
      <Defs ids={ids} />
      <Draw ids={ids} on={on} />
    </svg>
  );
}

/* ---------- the card list ---------- */

export type IllustratedItem = { k: string; title: string; body: string[]; art: string; alt: string };

function Card({ item, render }: { item: IllustratedItem; render: (t: string) => ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setOn(true);
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        setOn(e.isIntersecting);
        if (e.isIntersecting) setSeen(true);
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <article ref={ref} className={`la-card ${seen ? "in" : ""} ${on ? "on" : ""}`}>
      <i className="lg-corner tl" aria-hidden="true" />
      <i className="lg-corner br" aria-hidden="true" />
      <div className="la-art">
        <Art name={item.art} label={item.alt} on={on} />
      </div>
      <div className="la-text">
        <p className="la-k">{item.k}</p>
        <h3 className="la-title">{item.title}</h3>
        {item.body.map((t, i) => (
          <p key={i} className="la-body">
            {render(t)}
          </p>
        ))}
      </div>
    </article>
  );
}

export function Illustrated({ items, render }: { items: IllustratedItem[]; render: (t: string) => ReactNode }) {
  return (
    <div className={`la-list ${instrumentSerif.variable}`}>
      {items.map((it) => (
        <Card key={it.k} item={it} render={render} />
      ))}
    </div>
  );
}
