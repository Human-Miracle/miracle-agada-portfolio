"use client";

import { memo, useEffect, useRef } from "react";
import { JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./FlowPlayer.css";

const mono = JetBrains_Mono({
  variable: "--font-fw-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  preload: false,
});

const sans = localFont({
  variable: "--font-fw-sans",
  src: "../public/fonts/Delight.woff2",
  weight: "100 900",
  preload: false,
});

/**
 * One step of a flow. Short keys follow the original data:
 * b base screen, t title, s short rail label, d description, a action that
 * leads to the next step, auto (advances by itself), hs hotspot [x%, y%],
 * tall (screen scrolls), ns (don't auto-scroll it), tag (Branch, Error state,
 * Fallback), q open question, o overlay image, k overlay kind (sheet, modal,
 * sys), ow overlay width %, ho (hotspot sits on the overlay).
 */
export type FlowStep = {
  b: string;
  t: string;
  s: string;
  d: string;
  a?: string;
  auto?: number;
  hs?: [number, number];
  tall?: number;
  ns?: number;
  tag?: string;
  q?: string;
  o?: string;
  k?: "sheet" | "modal" | "sys";
  ow?: number;
  ho?: number;
};

export type Flow = { id: string; label: string; steps: FlowStep[] };

const pad = (n: number) => (n < 10 ? "0" : "") + n;

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls?: string,
  txt?: string,
): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
}

function mini(s: FlowStep, lazy?: boolean) {
  const m = el("span", "fw-mini" + (s.o ? " has-o" : ""));
  const b = el("img", "b");
  b.alt = "";
  b.decoding = "async";
  if (lazy) b.loading = "lazy";
  b.src = s.b;
  m.appendChild(b);
  if (s.o) {
    const o = el("img", "o " + s.k);
    o.alt = "";
    o.decoding = "async";
    if (lazy) o.loading = "lazy";
    o.src = s.o;
    o.style.setProperty("--ow", s.ow + "%");
    m.appendChild(o);
  }
  return m;
}

/** Wires the player's behaviour onto its rendered markup; returns a cleanup. */
function mountPlayer(root: HTMLElement, flows: Flow[]) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EASE = "cubic-bezier(.2,.85,.25,1)";
  const q = <T extends Element = HTMLElement>(s: string) =>
    root.querySelector(s) as T;

  const view = q(".fw-view");
  const layers = Array.from(root.querySelectorAll<HTMLElement>(".fw-ly"));
  const scrim = q(".fw-scrim");
  const ov = q(".fw-ov");
  const ovImg = ov.querySelector("img") as HTMLImageElement;
  const ovHs = ov.querySelector(".fw-hs") as HTMLElement;
  const num = q(".fw-num");
  const tot = q(".fw-tot");
  const kind = q(".fw-kind");
  const title = q(".fw-title");
  const desc = q(".fw-desc");
  const qq = q(".fw-q");
  const text = q(".fw-text");
  const go = q(".fw-go");
  const goL = q(".fw-go-l");
  const goA = q(".fw-go-a");
  const goT = q(".fw-go-t");
  const rail = q(".fw-rail");
  const prog = q(".fw-prog i");
  const prevB = q<HTMLButtonElement>(".fw-prev");
  const nextB = q<HTMLButtonElement>(".fw-next");
  const pp = q(".fw-pp");
  const pn = q(".fw-pn");
  const play = q(".fw-play");
  const playT = play.querySelector("span") as HTMLElement;
  const tabs = Array.from(root.querySelectorAll<HTMLElement>(".fw-tab"));

  let F = 0;
  let cur = -1;
  let L = 0;
  let steps = flows[0].steps;
  let thumbs: HTMLElement[] = [];
  let token = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let playing = false;
  let seen = false;
  let visible = false;
  let scrollRaf = 0;
  let scrollTok = 0;
  let progAnim: Animation | null = null;
  let disposed = false;
  const listeners = new AbortController();
  const timeouts = new Set<ReturnType<typeof setTimeout>>();
  const later = (fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      timeouts.delete(id);
      if (!disposed) fn();
    }, ms);
    timeouts.add(id);
  };

  function buildRail() {
    rail.textContent = "";
    thumbs = [];
    steps.forEach((s, i) => {
      if (i) {
        const prev = steps[i - 1];
        const alt =
          s.tag === "Branch" || s.tag === "Error state" || s.tag === "Fallback";
        const lk = el("span", "fw-link" + (alt ? " alt" : ""));
        lk.appendChild(el("em", "", prev.a || ""));
        lk.setAttribute("aria-hidden", "true");
        rail.appendChild(lk);
      }
      const b = el("button", "fw-th");
      b.type = "button";
      b.setAttribute("role", "listitem");
      b.setAttribute("aria-label", "Screen " + (i + 1) + ": " + s.t);
      const im = el("span", "fw-th-i");
      im.appendChild(mini(s, true));
      b.appendChild(im);
      const n = el("span", "fw-th-n");
      n.appendChild(el("b", "", pad(i + 1)));
      n.appendChild(document.createTextNode(s.s));
      b.appendChild(n);
      b.addEventListener("click", () => {
        stop();
        show(i);
      });
      rail.appendChild(b);
      thumbs.push(b);
    });
  }

  function setHs(node: HTMLElement, s: FlowStep, on: boolean) {
    node.classList.remove("on");
    if (on && s.hs) {
      node.style.left = s.hs[0] + "%";
      node.style.top = s.hs[1] + "%";
      const t = token;
      later(() => {
        if (t === token) node.classList.add("on");
      }, reduce ? 0 : 650);
    }
  }

  function autoScroll(ly: HTMLElement) {
    cancelAnimationFrame(scrollRaf);
    const t = ++scrollTok;
    if (reduce) return;
    later(() => {
      if (t !== scrollTok) return;
      const max = ly.scrollHeight - ly.clientHeight;
      let t0: number | null = null;
      if (max < 8) return;
      const tick = (ts: number) => {
        if (t !== scrollTok || disposed) return;
        if (t0 == null) t0 = ts;
        const p = Math.min(1, (ts - t0) / 1500);
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        ly.scrollTop = max * e;
        if (p < 1) scrollRaf = requestAnimationFrame(tick);
      };
      tick(performance.now());
    }, 900);
  }

  function setOv(s: FlowStep, t: number, delay: number) {
    function open() {
      if (t !== token) return;
      ov.className = "fw-ov " + s.k;
      ov.style.setProperty("--ow", s.ow + "%");
      ovImg.src = s.o as string;
      void ov.offsetWidth;
      ov.classList.add("in");
      scrim.classList.add("on");
      setHs(ovHs, s, !!s.ho);
    }
    ovHs.classList.remove("on");
    if (!s.o) {
      ov.classList.remove("in");
      scrim.classList.remove("on");
      return;
    }
    if (ov.classList.contains("in")) {
      ov.classList.remove("in");
      later(open, reduce ? 0 : 230);
    } else later(open, reduce ? 0 : delay);
  }

  function show(i: number, dir?: number) {
    if (i < 0 || i >= steps.length) return;
    const s = steps[i];
    const was = cur >= 0 ? steps[cur] : null;
    const t = ++token;
    if (dir == null) dir = i >= cur ? 1 : -1;
    const sameBase = !!was && was.b === s.b && cur !== -1;
    cur = i;
    if (!sameBase) {
      const out = layers[L];
      const inc = layers[1 - L];
      const img = inc.querySelector("img") as HTMLImageElement;
      inc.classList.toggle("tall", !!s.tall);
      img.src = s.b;
      inc.scrollTop = 0;
      inc.classList.add("on");
      out.classList.remove("on");
      L = 1 - L;
      if (!reduce && was && inc.animate) {
        const soft = s.tag === "Error state" || was.tag === "Error state";
        if (soft) {
          inc.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: "ease" });
          out.animate([{ opacity: 1 }, { opacity: 1 }], { duration: 380 });
        } else {
          inc.animate(
            [{ transform: "translateX(" + dir * 100 + "%)" }, { transform: "none" }],
            { duration: 520, easing: EASE },
          );
          out.animate(
            [
              { transform: "none", opacity: 1 },
              { transform: "translateX(" + -dir * 30 + "%)", opacity: 0.2 },
            ],
            { duration: 520, easing: EASE },
          );
        }
      }
      ov.classList.remove("in");
      scrim.classList.remove("on");
      if (s.tall && !s.ns) autoScroll(inc);
      else scrollTok++;
    }
    const ly = layers[L];
    setHs(ly.querySelector(".fw-hs") as HTMLElement, s, !s.ho && !s.o);
    setOv(s, t, sameBase ? 0 : 420);

    num.textContent = pad(i + 1);
    tot.textContent = "/ " + pad(steps.length);
    const k =
      s.tag ||
      (s.k === "sheet"
        ? "Bottom sheet"
        : s.k === "modal"
          ? "Modal"
          : s.k === "sys"
            ? "System prompt"
            : "Screen");
    kind.textContent = k;
    kind.setAttribute("data-k", k);
    title.textContent = s.t;
    desc.textContent = s.d;
    if (s.q) {
      qq.textContent = s.q;
      qq.hidden = false;
    } else qq.hidden = true;
    if (!reduce && text.animate)
      text.animate(
        [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }],
        { duration: 360, easing: "ease-out" },
      );
    const nx = steps[i + 1];
    if (nx) {
      goL.textContent = s.auto ? "Then, by itself" : "Then";
      goA.textContent = s.a || "Next";
      goT.textContent = "Opens: " + nx.t;
    } else if (flows.length > 1 && F < flows.length - 1) {
      goL.textContent = "End of this route";
      goA.textContent = "Next route: " + flows[F + 1].label;
      goT.textContent = "";
    } else {
      goL.textContent = "End of the flow";
      goA.textContent = "Start again";
      goT.textContent = "";
    }
    prevB.disabled = i === 0;
    nextB.disabled = false;

    pp.textContent = "";
    pn.textContent = "";
    if (steps[i - 1]) pp.appendChild(mini(steps[i - 1]));
    if (nx) {
      pn.appendChild(mini(nx));
      const pre = new Image();
      pre.src = nx.b;
      if (nx.o) {
        const pre2 = new Image();
        pre2.src = nx.o;
      }
    }
    thumbs.forEach((b, j) => {
      if (j === i) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
    const th = thumbs[i];
    if (th) {
      const left =
        th.offsetLeft - rail.offsetLeft - rail.clientWidth / 2 + th.offsetWidth / 2;
      if (rail.scrollTo) rail.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
      else rail.scrollLeft = left;
    }
    if (playing) schedule();
  }

  function setFlow(f: number, keep?: boolean) {
    F = f;
    steps = flows[f].steps;
    cur = -1;
    tabs.forEach((tb, j) => tb.setAttribute("aria-selected", j === f ? "true" : "false"));
    buildRail();
    show(0, 1);
    if (!keep) stop();
  }

  function next(user: boolean) {
    if (cur < steps.length - 1) show(cur + 1, 1);
    else if (flows.length > 1 && F < flows.length - 1) setFlow(F + 1, !user && playing);
    else if (user) {
      if (flows.length > 1) setFlow(0);
      else show(0, 1);
    } else stop(true);
  }

  function schedule() {
    clearTimeout(timer);
    if (progAnim) progAnim.cancel();
    if (!playing || !visible) return;
    const s = steps[cur];
    const ms = Math.max(
      s.tall && !s.ns ? 4600 : 2600,
      Math.min(6000, 1400 + 18 * s.d.length),
    );
    if (prog.animate)
      progAnim = prog.animate([{ width: "0%" }, { width: "100%" }], {
        duration: ms,
        easing: "linear",
        fill: "forwards",
      });
    timer = setTimeout(() => next(false), ms);
  }

  function start() {
    playing = true;
    play.setAttribute("aria-pressed", "true");
    playT.textContent = "Pause";
    if (cur >= steps.length - 1 && (flows.length === 1 || F === flows.length - 1)) {
      if (flows.length > 1) setFlow(0, true);
      else show(0, 1);
    }
    schedule();
  }

  function stop(done?: boolean) {
    playing = false;
    clearTimeout(timer);
    if (progAnim) {
      progAnim.cancel();
      progAnim = null;
    }
    play.setAttribute("aria-pressed", "false");
    playT.textContent = done ? "Replay" : "Play flow";
  }

  const on = (
    node: EventTarget,
    ev: string,
    fn: (e: Event) => void,
    opts?: AddEventListenerOptions,
  ) => node.addEventListener(ev, fn, { ...opts, signal: listeners.signal });

  on(play, "click", () => (playing ? stop() : start()));
  on(go, "click", () => {
    stop();
    next(true);
  });
  on(nextB, "click", () => {
    stop();
    next(true);
  });
  on(prevB, "click", () => {
    stop();
    show(cur - 1, -1);
  });
  on(pp, "click", () => {
    stop();
    show(cur - 1, -1);
  });
  on(pn, "click", () => {
    stop();
    next(true);
  });
  on(view, "click", () => {
    stop();
    next(true);
  });
  on(view, "keydown", (e) => {
    const k = (e as KeyboardEvent).key;
    if (k === "Enter" || k === " ") {
      e.preventDefault();
      stop();
      next(true);
    }
  });
  tabs.forEach((tb, j) => on(tb, "click", () => setFlow(j)));
  on(root, "keydown", (e) => {
    const k = (e as KeyboardEvent).key;
    if (k === "ArrowRight") {
      e.preventDefault();
      stop();
      next(true);
    } else if (k === "ArrowLeft") {
      e.preventDefault();
      stop();
      show(cur - 1, -1);
    }
  });
  ["wheel", "touchstart"].forEach((ev) =>
    on(
      view,
      ev,
      () => {
        cancelAnimationFrame(scrollRaf);
        scrollTok++;
      },
      { passive: true },
    ),
  );
  let sx: number | null = null;
  let sy = 0;
  on(
    view,
    "touchstart",
    (e) => {
      const t = (e as TouchEvent).touches[0];
      sx = t.clientX;
      sy = t.clientY;
    },
    { passive: true },
  );
  on(view, "touchend", (e) => {
    if (sx == null) return;
    const t = (e as TouchEvent).changedTouches[0];
    const dx = t.clientX - sx;
    const dy = t.clientY - sy;
    sx = null;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      e.preventDefault();
      stop();
      if (dx < 0) next(true);
      else show(cur - 1, -1);
    }
  });

  buildRail();
  show(0, 1);

  let io: IntersectionObserver | null = null;
  if ("IntersectionObserver" in window) {
    io = new IntersectionObserver(
      (es) => {
        visible = es[0].isIntersecting && es[0].intersectionRatio > 0.4;
        if (visible && !seen) {
          seen = true;
          if (!reduce) start();
        } else if (playing) {
          if (visible) schedule();
          else {
            clearTimeout(timer);
            if (progAnim) progAnim.pause();
          }
        }
      },
      { threshold: [0, 0.4, 0.7] },
    );
    io.observe(q(".fw-main"));
  } else visible = true;

  return () => {
    disposed = true;
    listeners.abort();
    io?.disconnect();
    clearTimeout(timer);
    timeouts.forEach(clearTimeout);
    cancelAnimationFrame(scrollRaf);
    progAnim?.cancel();
  };
}

const ARROW_PREV = <path d="M10 3 5 8l5 5" />;
const ARROW_NEXT = <path d="m6 3 5 5-5 5" />;

function Layer() {
  return (
    <div className="fw-ly">
      <div className="fw-pg">
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img alt="" decoding="async" />
        <i className="fw-hs" />
      </div>
    </div>
  );
}

function FlowPlayer({ flows, caption }: { flows: Flow[]; caption?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    // The markup below is static; everything that changes is driven here.
    return mountPlayer(ref.current, flows);
  }, [flows]);

  const first = flows[0].steps[0];

  return (
    <figure className={`fw-wrap my-4 ${mono.variable} ${sans.variable}`}>
      <div className="fw" ref={ref}>
        <div className="fw-bar">
          {flows.length > 1 ? (
            <div className="fw-tabs" role="tablist" aria-label="Routes">
              {flows.map((f, i) => (
                <button
                  key={f.id}
                  type="button"
                  className="fw-tab"
                  role="tab"
                  aria-selected={i === 0 ? "true" : "false"}
                >
                  {f.label}
                  <i>{f.steps.length}</i>
                </button>
              ))}
            </div>
          ) : (
            <p className="fw-name">
              {flows[0].label}
              <i>{flows[0].steps.length} screens</i>
            </p>
          )}
          <button type="button" className="fw-play" aria-pressed="false">
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <path className="p1" d="M2.5 1.2 10.5 6l-8 4.8z" />
              <path className="p2" d="M2.5 1.5h2.6v9H2.5zM6.9 1.5h2.6v9H6.9z" />
            </svg>
            <span>Play flow</span>
          </button>
        </div>
        <div className="fw-main">
          <div className="fw-stage">
            <button type="button" className="fw-nav fw-prev" aria-label="Previous screen">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                {ARROW_PREV}
              </svg>
            </button>
            <button type="button" className="fw-peek fw-pp" tabIndex={-1} aria-hidden="true" />
            <div className="fw-dev">
              <div
                className="fw-view"
                role="button"
                tabIndex={0}
                aria-label="Phone screen. Activate to go to the next screen"
              >
                <Layer />
                <Layer />
                <div className="fw-scrim" />
                <div className="fw-ov">
                  {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
                  <img alt="" decoding="async" />
                  <i className="fw-hs" />
                </div>
              </div>
            </div>
            <button type="button" className="fw-peek fw-pn" tabIndex={-1} aria-hidden="true" />
            <button type="button" className="fw-nav fw-next" aria-label="Next screen">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                {ARROW_NEXT}
              </svg>
            </button>
          </div>
          <div className="fw-info">
            <div className="fw-prog" aria-hidden="true">
              <i />
            </div>
            <div className="fw-text" aria-live="polite">
              <p className="fw-meta">
                <b className="fw-num">01</b>
                <span className="fw-tot">/ {pad(flows[0].steps.length)}</span>
                <span className="fw-kind">Screen</span>
              </p>
              <h3 className="fw-title">{first.t}</h3>
              <p className="fw-desc">{first.d}</p>
              <p className="fw-q" hidden />
            </div>
            <button type="button" className="fw-go">
              <span className="fw-go-l">Then</span>
              <span className="fw-go-a" />
              <span className="fw-go-t" />
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8h10M9 4l4 4-4 4" />
              </svg>
            </button>
            <p className="fw-hint">
              Tap or swipe the phone, use the arrow keys, or pick any screen below.
            </p>
          </div>
        </div>
        <div className="fw-rail" role="list" aria-label="All screens in this flow" />
      </div>
      {caption && (
        <figcaption>
          <p className="mt-2 text-sm">{caption}</p>
        </figcaption>
      )}
    </figure>
  );
}

export default memo(FlowPlayer);
