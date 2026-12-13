"use client";

import Image from "next/image";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { Rich } from "./LegacyBlocks";
import "./KaykavBlocks.css";

/*
 * The KayKav LMS case study, rebuilt from the original page (mudiadesignfolio
 * /kaykav-lms) in this site's style: KayKav's own plate colours (navy and
 * blue for screenshots, gold for live screens, because in KayKav's system
 * gold is the action), live screens running the platform's real components,
 * the cheat-the-player simulation, the two-looks switch, the commit chart,
 * the incident log and a course rail that only ticks a chapter off after
 * time spent on it.
 */

export type KkImg = { src: string; w?: number; h?: number; alt: string };
export type KkEntry = { date: string; kind: string; title: string; body: string[]; fix: string };
export type KkBlock = {
  kind:
    | "eyebrow"
    | "glance"
    | "plate"
    | "pair"
    | "phones"
    | "note"
    | "aside"
    | "live"
    | "promises"
    | "cheat"
    | "looks"
    | "chart"
    | "numbers"
    | "log"
    | "credits"
    | "rail";
  text?: string;
  caption?: string;
  tone?: "navy" | "blue" | "gold-soft" | "paper";
  src?: string;
  w?: number;
  h?: number;
  alt?: string;
  tall?: boolean;
  items?: KkImg[] | string[][];
  /* glance */
  meta?: string;
  arc?: string[][];
  proof?: { k: string; n: string; p: string };
  facts?: string[][];
  tags?: string[];
  visit?: string;
  jump?: string[][];
  /* live */
  url?: string;
  title?: string;
  scroll?: number;
  /* looks */
  blue?: KkImg;
  shell?: KkImg;
  /* log */
  entries?: KkEntry[];
  /* rail */
  chapters?: string[][];
};

const SIZES = "(min-width: 1200px) 896px, (min-width: 768px) 768px, 100vw";

function Cap({ text }: { text?: string }) {
  return text ? <figcaption>{text}</figcaption> : null;
}

/* ---------------- at a glance ---------------- */
function Glance({ b }: { b: KkBlock }) {
  const jump = (id: string) => (e: React.MouseEvent) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };
  return (
    <section className="kk-glance" aria-label="At a glance">
      <div className="kk-g-top">
        <ul className="kk-tags" aria-label="Project type">
          {b.tags?.map((t) => <li key={t}>{t}</li>)}
        </ul>
        <span>{b.meta}</span>
      </div>
      <div className="kk-g-grid">
        <ol className="kk-g-arc">
          {b.arc?.map(([k, p]) => (
            <li key={k}>
              <span className="k">{k}</span>
              <p>{p}</p>
            </li>
          ))}
        </ol>
        {b.proof && (
          <div className="kk-g-proof">
            <span className="k">{b.proof.k}</span>
            <b>{b.proof.n}</b>
            <p>{b.proof.p}</p>
          </div>
        )}
      </div>
      <div className="kk-g-foot">
        <dl className="kk-g-facts">
          {b.facts?.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <nav className="kk-g-jump" aria-label="Chapters">
          <span>Jump to a chapter</span>
          {b.jump?.map(([id, label], i) => (
            <a key={id} href={`#${id}`} onClick={jump(id)}>
              <b>{String(i + 1).padStart(2, "0")}</b>
              {label}
            </a>
          ))}
        </nav>
      </div>
      {b.visit && (
        <a className="kk-visit" href={b.visit} target="_blank" rel="noopener noreferrer">
          {b.visit.replace(/^https?:\/\//, "")} <span aria-hidden="true">↗</span>
        </a>
      )}
    </section>
  );
}

/* ---------------- plates ---------------- */
function Plate({ b }: { b: KkBlock }) {
  return (
    <figure className={`kk-plate ${b.tone ?? "navy"} ${b.tall ? "tall" : ""}`}>
      <Image src={b.src!} width={b.w ?? 1920} height={b.h ?? 1200} alt={b.alt ?? ""} sizes={SIZES} />
      <Cap text={b.caption} />
    </figure>
  );
}

function Pair({ b }: { b: KkBlock }) {
  const items = (b.items ?? []) as KkImg[];
  return (
    <div className="kk-pair">
      {items.map((it) => (
        <figure key={it.src} className="kk-plate navy tight">
          <Image src={it.src} width={it.w ?? 1920} height={it.h ?? 1200} alt={it.alt} sizes="(min-width: 768px) 440px, 100vw" />
        </figure>
      ))}
    </div>
  );
}

function Phones({ b }: { b: KkBlock }) {
  const items = (b.items ?? []) as KkImg[];
  return (
    <figure className="kk-plate navy kk-phones">
      {items.map((it) => (
        <Image key={it.src} src={it.src} width={780} height={1688} alt={it.alt} sizes="(min-width: 768px) 260px, 30vw" />
      ))}
      <Cap text={b.caption} />
    </figure>
  );
}

/* ---------------- live screens ---------------- */
const lookNow = () => {
  try {
    return localStorage.getItem("kk-look") === "shell" ? "shell" : "blue";
  } catch {
    return "blue";
  }
};

function Live({ b }: { b: KkBlock }) {
  const figRef = useRef<HTMLElement>(null);
  const portRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [load, setLoad] = useState(false);
  const [on, setOn] = useState(false);
  const [fine, setFine] = useState(true);
  const [dim, setDim] = useState({ dw: 1440, dh: 900, s: 0 });

  useEffect(() => {
    setFine(matchMedia("(pointer: fine)").matches);
    const port = portRef.current;
    const fig = figRef.current;
    if (!port || !fig) return;
    // Laid out at the product's own size (desktop 1440x900, phone 390x760)
    // and scaled to fit, so it renders exactly as the platform does.
    const size = () => {
      const cw = port.clientWidth;
      if (!cw) return;
      const phone = cw < 640;
      const dw = phone ? 390 : 1440;
      setDim({ dw, dh: phone ? 760 : 900, s: cw / dw });
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(port);
    const io = new IntersectionObserver(
      (es) => {
        if (es[0].isIntersecting) {
          setLoad(true);
          io.disconnect();
        }
      },
      { rootMargin: "900px 0px" },
    );
    io.observe(fig);
    const away = (e: PointerEvent) => {
      if (!fig.contains(e.target as Node)) setOn(false);
    };
    document.addEventListener("pointerdown", away);
    return () => {
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("pointerdown", away);
    };
  }, []);

  const onLoad = () => {
    const w = frameRef.current?.contentWindow;
    if (!w) return;
    try {
      if (b.scroll && dim.dw > 400) w.scrollTo(0, b.scroll);
      w.postMessage({ kkLook: lookNow() }, "*");
    } catch {}
  };

  const use = () => {
    setLoad(true);
    setOn(true);
    requestAnimationFrame(() => frameRef.current?.focus());
  };

  return (
    <figure
      ref={figRef}
      className={`kk-live ${on ? "on" : ""}`}
      onPointerLeave={(e) => {
        if (fine && e.pointerType === "mouse") setOn(false);
      }}
    >
      <div className="kk-win">
        <div className="kk-win-bar">
          <span className="u">{b.url}</span>
          <span className="live">Live</span>
        </div>
        <div ref={portRef} className="kk-port" style={{ aspectRatio: `${dim.dw} / ${dim.dh}` }}>
          {load && dim.s > 0 && (
            <iframe
              ref={frameRef}
              src={b.src}
              title={b.title}
              tabIndex={on ? 0 : -1}
              onLoad={onLoad}
              style={{ width: dim.dw, height: dim.dh, transform: `scale(${dim.s})` }}
            />
          )}
          <button type="button" className="kk-try" onClick={use} aria-label={`Use the live screen: ${b.title}`}>
            <span>{fine ? "Click to use this screen" : "Tap to use this screen"}</span>
          </button>
        </div>
      </div>
      <Cap text={b.caption} />
    </figure>
  );
}

/* ---------------- fair by design ---------------- */
function Promises({ b }: { b: KkBlock }) {
  const items = (b.items ?? []) as string[][];
  return (
    <ul className="kk-promises">
      {items.map(([strong, body, like]) => (
        <li key={strong}>
          <strong>{strong}</strong> {body}
          <span className="like">{like}</span>
        </li>
      ))}
    </ul>
  );
}

const DUR = 600;
const SPEED = 30;
const NEED = 0.9;
const fmt = (s: number) => {
  s = Math.floor(s);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m < 10 ? "0" : ""}${m}:${r < 10 ? "0" : ""}${r}`;
};

function Cheat({ b }: { b: KkBlock }) {
  const [pos, setPos] = useState(0);
  const [watched, setWatched] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [server, setServer] = useState("");
  const st = useRef({ pos: 0, watched: 0, last: 0, raf: 0 });

  const step = useCallback((t: number) => {
    const s = st.current;
    const dt = Math.min((t - s.last) / 1000, 0.25);
    s.last = t;
    const credit = Math.min(dt * SPEED, DUR - s.pos);
    s.pos += credit;
    s.watched = Math.min(DUR, s.watched + credit);
    setPos(s.pos);
    setWatched(s.watched);
    if (s.pos >= DUR) {
      setPlaying(false);
      setServer("Video ended.");
      return;
    }
    s.raf = requestAnimationFrame(step);
  }, []);

  useEffect(() => () => cancelAnimationFrame(st.current.raf), []);

  const toggle = () => {
    const s = st.current;
    if (playing) {
      cancelAnimationFrame(s.raf);
      setPlaying(false);
      return;
    }
    if (s.pos >= DUR) {
      s.pos = 0;
      setPos(0);
    }
    setPlaying(true);
    setServer("Playing. Only time that has really passed is counted.");
    s.last = performance.now();
    s.raf = requestAnimationFrame(step);
  };

  const pct = Math.min(100, (watched / DUR) * 100);
  return (
    <figure className="kk-plate navy kk-demo-plate">
      <div className="kk-demo">
        <div className="kk-demo-head">
          <h3>Try to cheat the player</h3>
          <span>Simulation · 30× speed</span>
        </div>
        <p className="hint">
          Drag the playhead to the end. Your position jumps, but nothing counts as watched. Press play and the gold bar
          fills only with real playback. The lesson completes at the white mark, 90% of a 10-minute video.
        </p>
        <div className="kk-screen" aria-hidden="true">
          <div className="t">
            {fmt(pos)} <small>/ 10:00</small>
          </div>
          {watched / DUR >= NEED && <span className="done">Lesson complete</span>}
        </div>
        <div className="kk-controls">
          <button className="kk-btn44" type="button" aria-label={playing ? "Pause" : "Play"} onClick={toggle}>
            {playing ? "❚❚" : "▶"}
          </button>
          <div className="kk-track">
            <div className="bg" />
            <div className="w" style={{ width: `${pct}%` }} />
            <div className="mark" />
            <label className="sr-only" htmlFor="kk-scrub">
              Playhead position
            </label>
            <input
              id="kk-scrub"
              type="range"
              min={0}
              max={DUR}
              step={1}
              value={Math.round(pos)}
              onChange={(e) => {
                st.current.pos = Number(e.target.value);
                setPos(st.current.pos);
                setServer(`Jumped to ${Math.round(st.current.pos)}s. Watched time unchanged.`);
              }}
            />
          </div>
        </div>
        <dl className="kk-reads">
          <div>
            <dt>Where you are</dt>
            <dd>{Math.round(pos)}s</dd>
          </div>
          <div>
            <dt>Watched, earned</dt>
            <dd>{Math.round(watched)}s</dd>
          </div>
          <div>
            <dt>Completion</dt>
            <dd>{Math.floor(pct)}%</dd>
          </div>
        </dl>
        <div className="kk-demo-actions">
          <button
            className="kk-kbtn"
            type="button"
            onClick={() => setServer("Claimed the whole video. Refused: nothing counted, because that time has not passed.")}
          >
            Claim you watched it all
          </button>
          <button
            className="kk-kbtn"
            type="button"
            onClick={() => {
              cancelAnimationFrame(st.current.raf);
              st.current.pos = 0;
              st.current.watched = 0;
              setPlaying(false);
              setPos(0);
              setWatched(0);
              setServer("");
            }}
          >
            Reset
          </button>
        </div>
        <p className="kk-server" aria-live="polite">
          {server}
        </p>
      </div>
      <Cap text={b.caption} />
    </figure>
  );
}

/* ---------------- two looks ---------------- */
function Looks({ b }: { b: KkBlock }) {
  const [look, setLook] = useState<"blue" | "shell">("blue");
  useEffect(() => {
    setLook(lookNow());
    const onStorage = (e: StorageEvent) => {
      if (e.key === "kk-look" && (e.newValue === "blue" || e.newValue === "shell")) setLook(e.newValue);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  const set = (l: "blue" | "shell") => {
    setLook(l);
    try {
      localStorage.setItem("kk-look", l);
    } catch {}
    // The same switch drives every live screen on the page.
    document.querySelectorAll<HTMLIFrameElement>(".kk-live iframe").forEach((f) => {
      try {
        f.contentWindow?.postMessage({ kkLook: l }, "*");
      } catch {}
    });
  };
  const opts: ["blue" | "shell", string][] = [
    ["blue", "Full blue"],
    ["shell", "Brand shell"],
  ];
  return (
    <figure className="kk-plate kk-looks" data-look={look}>
      <div className="kk-looks-bar">
        <span>Page look</span>
        <div className="kk-switch" role="radiogroup" aria-label="Page look for this page's screens">
          {opts.map(([l, label], i) => (
            <button
              key={l}
              type="button"
              role="radio"
              aria-checked={look === l}
              onClick={() => set(l)}
              onKeyDown={(e) => {
                if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                e.preventDefault();
                set(opts[(i + 1) % 2][0]);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="kk-looks-stack">
        {b.blue && <Image src={b.blue.src} width={1920} height={1200} alt={b.blue.alt} sizes={SIZES} />}
        {b.shell && <Image className="shell" src={b.shell.src} width={1920} height={1200} alt={b.shell.alt} sizes={SIZES} />}
      </div>
      <Cap text={b.caption} />
    </figure>
  );
}

/* ---------------- how it was built ---------------- */
const COUNTS: Record<string, number> = {
  "2026-07-18": 23, "2026-07-19": 6, "2026-07-20": 5, "2026-07-26": 8, "2026-07-27": 5, "2026-08-06": 3,
  "2026-08-07": 16, "2026-08-08": 12, "2026-08-09": 5, "2026-08-10": 5, "2026-08-11": 5, "2026-08-12": 12,
  "2026-08-13": 18, "2026-08-14": 18, "2026-08-15": 21, "2026-08-16": 2, "2026-08-21": 1, "2026-08-22": 2,
  "2026-08-28": 1, "2026-09-22": 2, "2026-10-07": 8, "2026-10-08": 9, "2026-10-09": 2, "2026-10-13": 5,
  "2026-10-14": 9,
};
const MONTHS: Record<string, string> = { "2026-08-01": "Aug", "2026-09-01": "Sep", "2026-10-01": "Oct" };

function Chart({ b }: { b: KkBlock }) {
  const DAY = 86400000;
  const start = Date.UTC(2026, 6, 18);
  const days = Math.round((Date.UTC(2026, 9, 14) - start) / DAY) + 1;
  const bars = Array.from({ length: days }, (_, i) => {
    const k = new Date(start + i * DAY).toISOString().slice(0, 10);
    return { k, c: COUNTS[k] || 0, i };
  });
  return (
    <figure className="kk-plate paper" aria-label="Commits per day, 18 July to 14 October 2026">
      <div className="kk-bars">
        {bars.map(({ k, c }) => (
          <i key={k} className={c ? "" : "zero"} style={{ height: `${(c / 23) * 100}%` }} title={`${k}: ${c} commits`} />
        ))}
        <span className="peak" style={{ left: "2.2%" }}>
          23 commits on day one, the scaffold
        </span>
      </div>
      <div className="kk-axis">
        <span style={{ left: 0 }}>18 Jul</span>
        {bars
          .filter(({ k }) => MONTHS[k])
          .map(({ k, i }) => (
            <span key={k} style={{ left: `${(i / days) * 100}%` }}>
              {MONTHS[k]}
            </span>
          ))}
        <span style={{ right: 0 }}>14 Oct</span>
      </div>
      <Cap text={b.caption} />
    </figure>
  );
}

function Numbers({ b }: { b: KkBlock }) {
  return (
    <div className="kk-numbers">
      {((b.items ?? []) as string[][]).map(([n, l]) => (
        <div key={l}>
          <b>{n}</b>
          <span>{l}</span>
        </div>
      ))}
    </div>
  );
}

function Log({ b }: { b: KkBlock }) {
  const entries = b.entries ?? [];
  const [f, setF] = useState("all");
  const kinds = ["all", "production", "process", "layout"];
  const count = (k: string) => (k === "all" ? entries.length : entries.filter((e) => e.kind === k).length);
  return (
    <figure className="kk-plate paper kk-log">
      <div className="kk-log-head">
        <h3>The incident log</h3>
        <div className="kk-filters" role="group" aria-label="Filter incidents">
          {kinds.map((k) => (
            <button key={k} type="button" className="kk-chip" aria-pressed={f === k} onClick={() => setF(k)}>
              {k[0].toUpperCase() + k.slice(1)} <span className="n">{count(k)}</span>
            </button>
          ))}
        </div>
      </div>
      <div>
        {entries
          .filter((e) => f === "all" || e.kind === f)
          .map((e) => (
            <article key={e.date + e.title} className="kk-entry">
              <div>
                <div className="when">
                  <time>{e.date}</time>
                  <span className={`tag ${e.kind}`}>{e.kind}</span>
                </div>
                <h3>{e.title}</h3>
              </div>
              <div>
                {e.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
                <p className="fix">
                  <b>Fix</b>
                  {e.fix}
                </p>
              </div>
            </article>
          ))}
      </div>
      <Cap text={b.caption} />
    </figure>
  );
}

function Credits({ b }: { b: KkBlock }) {
  return (
    <dl className="kk-credits">
      {((b.items ?? []) as string[][]).map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>
            {k === "Live" ? (
              <a href={`https://${v}`} target="_blank" rel="noopener noreferrer">
                {v}
              </a>
            ) : (
              v
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------------- the course rail ---------------- */
function Rail({ b }: { b: KkBlock }) {
  const chapters = b.chapters ?? [];
  const N = chapters.length;
  const [prog, setProg] = useState<number[]>(() => chapters.map(() => 0));
  const [cur, setCur] = useState(-1);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const els = chapters.map(([id]) => document.getElementById(id));
    // About a third of reading speed: enough to have read the gist, not to
    // have skimmed past.
    const need = els.map((el) => {
      const words = (el?.textContent?.match(/\S+/g) || []).length;
      return Math.max(6, Math.min(14, words * 0.045));
    });
    const t = chapters.map(() => 0);
    let last = performance.now();
    let raf = 0;
    let q = -1;
    let c0 = -2;
    let s0: boolean | null = null;
    const root = document.documentElement;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      if (document.hidden) return;
      const vh = window.innerHeight;
      const mid = vh * 0.45;
      let c = -1;
      for (let i = 0; i < N; i++) {
        const r = els[i]?.getBoundingClientRect();
        if (r && r.top <= mid && r.bottom > mid) {
          c = i;
          break;
        }
      }
      const first = els[0]?.getBoundingClientRect();
      const lastEl = els[N - 1]?.getBoundingClientRect();
      const s = !!first && !!lastEl && first.top < vh * 0.5 && lastEl.bottom > vh * 0.3;
      if (s !== s0) {
        s0 = s;
        setShow(s);
        root.style.setProperty("--kk-rail", s ? "56px" : "0px");
      }
      if (c !== c0) {
        c0 = c;
        setCur(c);
      }
      if (c >= 0 && t[c] < need[c]) {
        t[c] = Math.min(need[c], t[c] + dt);
        const qq = (now / 250) | 0;
        if (qq !== q || t[c] >= need[c]) {
          q = qq;
          setProg(t.map((v, i) => v / need[i]));
        }
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      root.style.removeProperty("--kk-rail");
    };
  }, [chapters, N]);

  const done = prog.filter((p) => p >= 1).length;
  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <>
      <p className="kk-done" aria-live="polite">
        {done === N ? (
          <>
            You read all <b>{N} of {N}</b> chapters, and the bar ticked each one only after you spent time on it. That
            is the same rule the platform uses for video.
          </>
        ) : (
          <>
            You&rsquo;ve read <b>{done} of {N}</b> chapters. Like the platform, this page only counts time you actually
            spent, so scrolling past doesn&rsquo;t count.
          </>
        )}
      </p>
      <nav className={`kk-rail ${show ? "show" : ""}`} aria-label="Case study chapters">
        <p className="kk-rail-k">
          <span>Course progress</span>
          <b>
            {done} of {N} read
          </b>
        </p>
        <ol>
          {chapters.map(([id, label], i) => (
            <li key={id} className={`${i === cur ? "is-cur" : ""} ${prog[i] >= 1 ? "done" : ""}`}>
              <a
                href={`#${id}`}
                onClick={go(id)}
                aria-label={`Chapter ${i + 1}: ${label}, ${prog[i] >= 1 ? "read" : "not read yet"}`}
              >
                <i style={{ "--p": Math.min(1, prog[i]).toFixed(3) } as React.CSSProperties} />
                <span>{label}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

export default function KaykavBlock({ b }: { b: KkBlock }) {
  switch (b.kind) {
    case "eyebrow":
      return <p className="kk-eye">{b.text}</p>;
    case "glance":
      return <Glance b={b} />;
    case "plate":
      return <Plate b={b} />;
    case "pair":
      return <Pair b={b} />;
    case "phones":
      return <Phones b={b} />;
    case "note":
      return (
        <p className="kk-note">
          <span className="kk-gold-dot" aria-hidden="true" />
          <span>{b.text}</span>
        </p>
      );
    case "aside":
      return <p className="kk-aside">{b.text}</p>;
    case "live":
      return <Live b={b} />;
    case "promises":
      return <Promises b={b} />;
    case "cheat":
      return <Cheat b={b} />;
    case "looks":
      return <Looks b={b} />;
    case "chart":
      return <Chart b={b} />;
    case "numbers":
      return <Numbers b={b} />;
    case "log":
      return <Log b={b} />;
    case "credits":
      return <Credits b={b} />;
    case "rail":
      return <Rail b={b} />;
    default:
      return <Fragment>{b.text ? <Rich text={b.text} /> : null}</Fragment>;
  }
}
