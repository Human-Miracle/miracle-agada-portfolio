"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { BROWN, CORAL, Defs, Fan, INK, Lines, Mono, PAPER, Scrap, Serif, useStep, type Ids } from "./PaperArt";

/* Illustrations for the Speaking page, drawn with the same paper kit as the
   Legacy case study. Each one only moves while it is on screen. */

function useOnScreen<T extends Element>(threshold = 0.2) {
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

function useIds(): Ids {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  return { dots: `${uid}d`, fine: `${uid}f`, fade: `${uid}a`, fadeUp: `${uid}u`, sphere: `${uid}s`, shadow: `${uid}h` };
}

/* ---------- hero: a stage microphone ---------- */

function Mic({ ids, on }: { ids: Ids; on: boolean }) {
  const grille = Array.from({ length: 7 }, (_, k) => 58 + k * 9);
  return (
    <>
      <g className={`sa-spin ${on ? "run" : ""}`}>
        <Fan x={160} y={118} r={114} from={0} to={360} n={28} />
      </g>
      <circle cx={160} cy={118} r={92} fill="#ebe2d4" />
      {[0, 1, 2].map((k) => (
        <g key={k} className={`sa-ring ${on ? "run" : ""}`} style={{ animationDelay: `${k * 0.8}s` }}>
          <path d={`M${206 + k * 14} ${72 - k * 6} a ${52 + k * 16} ${52 + k * 16} 0 0 1 0 ${82 + k * 18}`} fill="none" stroke={CORAL} strokeWidth="2" strokeLinecap="round" />
          <path d={`M${114 - k * 14} ${72 - k * 6} a ${52 + k * 16} ${52 + k * 16} 0 0 0 0 ${82 + k * 18}`} fill="none" stroke={CORAL} strokeWidth="2" strokeLinecap="round" />
        </g>
      ))}
      <g filter={`url(#${ids.shadow})`}>
        <path d="M140 150 q20 26 40 0" fill="none" stroke={INK} strokeWidth="3" />
        <rect x={157} y={166} width={6} height={44} fill={BROWN} />
        <rect x={132} y={208} width={56} height={8} rx={3} fill={INK} />
        <rect x={136} y={52} width={48} height={96} rx={24} fill={PAPER} />
        <rect x={136} y={52} width={48} height={96} rx={24} fill={`url(#${ids.dots})`} opacity="0.6" mask={`url(#${ids.sphere})`} />
        <rect x={136} y={52} width={48} height={96} rx={24} fill="none" stroke={INK} strokeWidth="1.4" />
        {grille.map((y) => (
          <line key={y} x1={142} y1={y} x2={178} y2={y} stroke={INK} strokeWidth="0.9" opacity="0.45" />
        ))}
        <rect x={134} y={112} width={52} height={10} fill={CORAL} />
      </g>
      <g className={`sa-float ${on ? "run" : ""}`}>
        <Scrap ids={ids} x={14} y={24} w={86} h={30} seed={7} tone="none">
          <Serif x={57} y={44} size={13} anchor="middle">
            ship it.
          </Serif>
        </Scrap>
      </g>
      <g className={`sa-float ${on ? "run" : ""}`} style={{ animationDelay: "-2s" }}>
        <Scrap ids={ids} x={204} y={178} w={108} h={26} seed={8} tone="flat">
          <Mono x={258} y={195} size={7.5} anchor="middle">
            AGENTS · USSD · UX
          </Mono>
        </Scrap>
      </g>
    </>
  );
}

/* ---------- topic 01: the two-agent split ---------- */

function Agents({ ids, on }: { ids: Ids; on: boolean }) {
  return (
    <>
      <Fan x={120} y={190} r={110} from={-160} to={-20} n={12} />
      <Scrap ids={ids} x={12} y={40} w={78} h={92} seed={21}>
        <Mono x={51} y={56} size={7} anchor="middle">
          PLANNER
        </Mono>
        <circle cx={51} cy={84} r={14} fill={`url(#${ids.dots})`} stroke={INK} strokeWidth="1" />
        <Lines x={26} y={110} w={50} n={3} />
      </Scrap>
      <Scrap ids={ids} x={150} y={40} w={78} h={92} seed={22}>
        <Mono x={189} y={56} size={7} anchor="middle">
          EXECUTOR
        </Mono>
        <rect x={175} y={70} width={28} height={28} fill={`url(#${ids.dots})`} stroke={INK} strokeWidth="1" />
        <Lines x={164} y={110} w={50} n={3} />
      </Scrap>
      <line x1={92} y1={86} x2={148} y2={86} stroke={INK} strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
      <g className={`sa-pass ${on ? "run" : ""}`}>
        <g filter={`url(#${ids.shadow})`}>
          <path d="M96 74 h22 l6 6 v18 h-28 z" fill={PAPER} stroke={INK} strokeWidth="1" />
          <path d="M118 74 v6 h6" fill="none" stroke={INK} strokeWidth="1" />
          <rect x={100} y={84} width={14} height={2} fill={CORAL} />
          <rect x={100} y={89} width={18} height={1.5} fill={INK} opacity="0.5" />
          <rect x={100} y={93} width={12} height={1.5} fill={INK} opacity="0.5" />
        </g>
      </g>
      <Mono x={120} y={22} size={7.5} anchor="middle" o={0.65}>
        projectport.md · one spec, every session
      </Mono>
    </>
  );
}

/* ---------- topic 02: a feature phone on a weak network ---------- */

function Phone({ ids, on }: { ids: Ids; on: boolean }) {
  const step = useStep(3, 1500, on);
  const menu = ["1. Register", "2. Clinics", "3. A nurse"];
  return (
    <>
      <Fan x={0} y={180} r={72} from={-90} to={0} n={7} />
      <g filter={`url(#${ids.shadow})`}>
        <rect x={74} y={14} width={78} height={156} rx={16} fill={PAPER} stroke={INK} strokeWidth="1.4" />
        <rect x={74} y={14} width={78} height={156} rx={16} fill={`url(#${ids.dots})`} opacity="0.35" mask={`url(#${ids.fade})`} />
        <rect x={84} y={30} width={58} height={62} rx={3} fill="#cfd8c9" stroke={INK} strokeWidth="1" />
        <Mono x={88} y={41} size={6} o={0.9}>
          *347*58#
        </Mono>
        {menu.map((m, k) => (
          <text key={m} x={88} y={55 + k * 11} className="la-mono" fontSize={6} fill={INK} opacity={k <= step ? 0.9 : 0.15} style={{ transition: "opacity .3s" }}>
            {m}
          </text>
        ))}
        {Array.from({ length: 12 }, (_, k) => (
          <rect key={k} x={88 + (k % 3) * 18} y={104 + Math.floor(k / 3) * 15} width={14} height={9} rx={3} fill={PAPER} stroke={INK} strokeWidth="0.8" />
        ))}
      </g>
      <g>
        {[0, 1, 2, 3].map((k) => (
          <rect key={k} x={176 + k * 9} y={62 - k * 8} width={6} height={10 + k * 8} fill={k === 0 ? CORAL : "none"} stroke={k === 0 ? CORAL : INK} strokeWidth="1" opacity={k === 0 ? 1 : 0.35} />
        ))}
        <Serif x={196} y={96} size={22} anchor="middle" fill={CORAL}>
          26%
        </Serif>
        <Mono x={196} y={108} size={6} anchor="middle">
          ON MOBILE INTERNET
        </Mono>
      </g>
    </>
  );
}

/* ---------- topic 03: from a pencil line to code ---------- */

function PenToCode({ ids, on }: { ids: Ids; on: boolean }) {
  return (
    <>
      <Fan x={0} y={0} r={110} from={0} to={90} n={8} />
      <Scrap ids={ids} x={30} y={40} w={180} h={108} seed={31} tone="none">
        <path
          className={`sa-draw ${on ? "run" : ""}`}
          d="M48 118 C 70 70, 96 70, 108 96 S 140 126, 150 92"
          fill="none"
          stroke={INK}
          strokeWidth="2"
          strokeLinecap="round"
          pathLength={1}
        />
        <g className={`sa-code ${on ? "run" : ""}`}>
          <Serif x={184} y={104} size={30} anchor="middle" fill={CORAL}>
            {"</>"}
          </Serif>
        </g>
      </Scrap>
      <g className={`sa-pencil ${on ? "run" : ""}`}>
        <g transform="rotate(38 150 60)">
          <rect x={140} y={12} width={16} height={58} fill={PAPER} stroke={INK} strokeWidth="1.2" />
          <rect x={140} y={12} width={16} height={58} fill={`url(#${ids.dots})`} opacity="0.5" mask={`url(#${ids.fade})`} />
          <rect x={140} y={4} width={16} height={9} fill={CORAL} stroke={INK} strokeWidth="1" />
          <path d="M140 70 L148 86 L156 70 Z" fill="#e7d3b0" stroke={INK} strokeWidth="1" />
          <path d="M146 82 L148 86 L150 82 Z" fill={INK} />
        </g>
      </g>
      <Mono x={120} y={168} size={7.5} anchor="middle" o={0.65}>
        design → product → the whole stack
      </Mono>
    </>
  );
}

/* ---------- the method: five plates that stack into one ---------- */

const PLATES = ["ProjectPort", "gstack", "Two-agent split", "The gates", "Bug ledger"];

function Plates({ ids, on }: { ids: Ids; on: boolean }) {
  const step = useStep(2, 3000, on);
  const stacked = step === 1;
  const spread: [number, number, number][] = [
    [14, 20, -7], [122, 14, 5], [30, 76, 4], [134, 70, -5], [78, 124, 3],
  ];
  return (
    <>
      <Fan x={120} y={100} r={130} from={190} to={350} n={12} />
      {PLATES.map((p, k) => {
        const [x, y, r] = spread[k];
        return (
          <g
            key={p}
            className="la-move"
            style={{
              transform: stacked ? `translate(${66 - x}px, ${30 + k * 22 - y}px) rotate(0deg)` : `rotate(${r}deg)`,
              transitionDelay: `${k * 70}ms`,
            }}
          >
            <Scrap ids={ids} x={x} y={y} w={104} h={26} seed={40 + k} tone={k % 2 ? "flat" : "fade"}>
              <rect x={x} y={y} width={5} height={26} fill={k % 2 ? BROWN : CORAL} />
              <Mono x={x + 12} y={y + 11} size={6} o={0.55}>
                {String(k + 1).padStart(2, "0")}
              </Mono>
              <Serif x={x + 12} y={y + 21} size={10.5}>
                {p}
              </Serif>
            </Scrap>
          </g>
        );
      })}
      <Mono x={120} y={174} size={7.5} anchor="middle" o={0.65}>
        {stacked ? "assembled, it transfers" : "five parts, one method"}
      </Mono>
    </>
  );
}

const ART: Record<string, (p: { ids: Ids; on: boolean }) => ReactNode> = {
  mic: Mic,
  agents: Agents,
  phone: Phone,
  "pen-to-code": PenToCode,
  plates: Plates,
};

export function SpeakingArt({ name, label, wide = false }: { name: string; label: string; wide?: boolean }) {
  const ids = useIds();
  const [ref, on] = useOnScreen<SVGSVGElement>(0.2);
  const Draw = ART[name];
  if (!Draw) return null;
  return (
    <svg ref={ref} viewBox={wide ? "0 0 320 240" : "0 0 240 180"} role="img" aria-label={label} className="sa-svg">
      <Defs ids={ids} />
      <Draw ids={ids} on={on} />
    </svg>
  );
}

/* ---------- the six gates, ticked off in order ---------- */

export function Gates({ gates }: { gates: string[] }) {
  const [ref, on] = useOnScreen<HTMLOListElement>(0.35);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!on || n >= gates.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setN(gates.length);
    const t = setTimeout(() => setN((v) => v + 1), n === 0 ? 250 : 420);
    return () => clearTimeout(t);
  }, [on, n, gates.length]);
  return (
    <ol ref={ref} className="sp-gates">
      {gates.map((g, k) => (
        <li key={g} className={k < n ? "ok" : ""}>
          <span className="sp-gate-n">Gate {String(k + 1).padStart(2, "0")}</span>
          <span className="sp-gate-box" aria-hidden="true">
            <svg viewBox="0 0 16 16">
              <path d="M3.5 8.5 L6.8 11.5 L12.5 4.5" />
            </svg>
          </span>
          <span className="sp-gate-t">{g}</span>
        </li>
      ))}
    </ol>
  );
}

/** Fades its children in the first time they scroll into view. */
export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const [ref, on] = useOnScreen<HTMLDivElement>(0.12);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (on) setSeen(true);
  }, [on]);
  return (
    <div ref={ref} className={`sp-reveal ${seen ? "in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}
