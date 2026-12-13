"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import localFont from "next/font/local";
import { instrumentSerif, instrumentSerifRoman } from "@/lib/serifFont";

// The wordmark's one weight, preloaded on the home page only.
const wordmarkFont = localFont({
  variable: "--font-hh-word",
  src: "../public/fonts/PasticheGrotesque-Black.woff2",
  weight: "900",
  display: "block",
});
import type { Project } from "@/lib/projects";
import "./HomeHero.css";

const serif = instrumentSerif;
export const EXPERIENCE: { year: string; org: string; href?: string; role: string }[] = [
  { year: "2026", org: "Gen Financial", href: "https://vantar.co", role: "Lead Design Engineer" },
  { year: "2026", org: "Toptal", href: "https://toptal.com", role: "Senior Product Designer" },
  { year: "2025", org: "Moniepoint Group", href: "https://moniepoint.com", role: "Senior Product Designer" },
  { year: "2024", org: "Gova HQ", href: "https://www.linkedin.com/company/gova-hq/", role: "Co-founder, CPO" },
  { year: "2023", org: "Medeloop", href: "https://medeloop.ai", role: "Senior Product Designer" },
  { year: "2021", org: "Prembly", href: "https://prembly.com", role: "Lead, Product Design" },
];

/** "Lead Design Engineer" → "Lead design engineer"; acronyms (CPO) stay. */
const sentence = (t: string) =>
  t
    .split(" ")
    .map((w, i) => (/^[A-Z]{2,}[,.]?$/.test(w) ? w : i ? w.toLowerCase() : w))
    .join(" ");

/** Launch year per case, shown as "(Shipped YEAR)" in the Selected work list. */
const SHIPPED: Record<string, string> = {
  vantar: "2026",
  kaykav: "2026",
  govapay: "2024",
  bloc: "2022/2023",
  legacy: "2026",
  clafiya: "2021",
};

const WORD = "miracle";

/* Slow slate-blue gradient: ink → deep slate → steel blue → ice, drifting
   with fbm noise and sinking as the page scrolls. In light mode the same
   drift runs paper → ice → steel blue. */
const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
const FRAG = `precision highp float; varying vec2 v; uniform float uT, uS, uA, uI, uL;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<4;i++){ s += a*n(p); p = p*2.03 + 7.1; a *= .5; } return s; }
void main(){ vec2 p = v; p.x *= uA; float t = uT*.045;
  vec2 q = vec2(fbm(p*1.6 + t), fbm(p*1.6 - t + 3.7)); float f = fbm(p*1.3 + q*1.7 + vec2(0., uS*.6));
  float m = smoothstep(.44, 0., abs(v.y - .58 - uS*.3 + (f-.5)*.34)) * (.35 + .75*f) * smoothstep(0., .5, 1.-abs(v.x-.5)*1.5);
  vec3 ink = vec3(.039,.055,.075);
  vec3 c = mix(vec3(0.), vec3(.129,.239,.369), smoothstep(.12,.5,m)); c = mix(c, vec3(.329,.522,.722), smoothstep(.45,.8,m)); c = mix(c, vec3(.86,.9,.95), smoothstep(.84,1.08,m));
  c = ink + c * .8 * uI;
  vec3 paper = vec3(.98,.988,.992);
  vec3 l = mix(paper, vec3(.87,.91,.955), smoothstep(.1,.5,m)); l = mix(l, vec3(.66,.76,.87), smoothstep(.45,.82,m)); l = mix(l, vec3(.42,.58,.76), smoothstep(.86,1.1,m));
  l = mix(paper, l, uI);
  gl_FragColor = vec4(mix(c, l, uL), 1.); }`;

/** Starts the gradient on `canvas`; returns a cleanup, or null if WebGL is unavailable. */
function startGradient(canvas: HTMLCanvasElement, hero: HTMLElement, reduce: boolean) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = sh(gl.VERTEX_SHADER, VERT);
  const fs = sh(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uT = gl.getUniformLocation(prog, "uT");
  const uS = gl.getUniformLocation(prog, "uS");
  const uA = gl.getUniformLocation(prog, "uA");
  const uI = gl.getUniformLocation(prog, "uI");
  const uL = gl.getUniformLocation(prog, "uL");

  // The gradient is soft and blurry, so it renders at a third of the CSS
  // size and the browser scales it up: ~9x fewer pixels to shade.
  const SCALE = 0.34;
  const size = () => {
    const w = Math.max(1, Math.round(canvas.clientWidth * SCALE));
    const h = Math.max(1, Math.round(canvas.clientHeight * SCALE));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    gl.uniform1f(uA, w / Math.max(h, 1));
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(canvas);

  let visible = true;
  const io = new IntersectionObserver((es) => (visible = es[0].isIntersecting));
  io.observe(hero);

  let raf = 0;
  let intro = reduce ? 1 : 0;
  let last = performance.now();
  const t0 = last;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (!visible || document.hidden) {
      last = now;
      return;
    }
    // 30fps is plenty for a slow drift and halves the work.
    if (now - last < 32) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (intro < 1) intro = Math.min(1, intro + dt / 1.9);
    const ie = 1 - Math.pow(1 - intro, 4);
    const r = hero.getBoundingClientRect();
    const vh = window.innerHeight;
    const s = Math.max(0, -r.top) / vh;
    gl.uniform1f(uT, reduce ? 12 : (now - t0) / 1000 + 12);
    gl.uniform1f(uS, s);
    gl.uniform1f(uI, ie * (1 - Math.min(1, Math.max(0, (s - 0.35) * 1.6))));
    // Light theme: the same drift in ice and steel blue on paper.
    gl.uniform1f(uL, document.documentElement.dataset.theme === "light" ? 1 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}

const pad = (n: number) => ("0" + n).slice(-2);

function hrefOf(p: Project) {
  return p.linkType === "external" ? p.url || "#" : p.url || `/projects/${p.slug}`;
}

export default function HomeHero({ projects }: { projects: Project[] }) {
  const heroRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [noGl, setNoGl] = useState(false);
  // What the centre caption shows: a case study (p) or a role (e).
  const [sel, setSel] = useState<{ kind: "p" | "e"; i: number }>({ kind: "p", i: 0 });
  const [touch, setTouch] = useState(false);
  const N = projects.length;

  // Wordmark fills the frame edge to edge.
  const fitWord = useCallback(() => {
    const wm = wordRef.current;
    if (!wm) return;
    wm.style.fontSize = "200px";
    const w = (wm.firstElementChild as HTMLElement).getBoundingClientRect().width;
    if (w) wm.style.fontSize = 200 * (wm.clientWidth / w) * 0.995 + "px";
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    fitWord();
    window.addEventListener("resize", fitWord);
    let stop: (() => void) | null = null;
    let dead = false;
    // Show the type first. The still gradient is painted by CSS; the moving
    // one starts only after the page has loaded and the browser is idle, so
    // compiling it never competes with loading or the first interactions.
    const startGl = () => {
      if (dead) return;
      if (canvasRef.current && heroRef.current) stop = startGradient(canvasRef.current, heroRef.current, reduce);
      if (!stop) setNoGl(true);
    };
    const idle = "requestIdleCallback" in window;
    let glTimer = 0;
    const schedule = () => {
      if (dead) return;
      glTimer = idle ? window.requestIdleCallback(startGl, { timeout: 2500 }) : window.setTimeout(startGl, 600);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    let shown = false;
    const go = () => {
      fitWord();
      if (shown) return;
      shown = true;
      requestAnimationFrame(() => setReady(true));
    };
    // The wordmark's font is preloaded, so this is normally instant; never
    // hold the intro for more than a moment on a slow connection.
    if (document.fonts?.ready) {
      document.fonts.ready.then(go);
      window.setTimeout(go, 700);
    } else go();
    return () => {
      dead = true;
      window.removeEventListener("resize", fitWord);
      window.removeEventListener("load", schedule);
      if (idle) window.cancelIdleCallback(glTimer);
      else window.clearTimeout(glTimer);
      stop?.();
    };
  }, [fitWord]);

  // The caption cycles through the work on every screen. On desktop it
  // pauses while the pointer is over either list (hover takes over) and
  // carries on from there when it leaves; on touch screens a tap opens the
  // case showing.
  const hovering = useRef(false);
  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) setTouch(true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      const r = heroRef.current?.getBoundingClientRect();
      if (hovering.current || document.hidden || !r || r.bottom < window.innerHeight * 0.4) return;
      setSel((s) => ({ kind: "p", i: s.kind === "p" ? (s.i + 1) % N : 0 }));
    }, 2800);
    return () => clearInterval(id);
  }, [N]);
  const pause = {
    onMouseEnter: () => (hovering.current = true),
    onMouseLeave: () => (hovering.current = false),
  };

  const exp = sel.kind === "e" ? EXPERIENCE[sel.i] : null;
  const p = projects[sel.kind === "p" ? sel.i : 0];
  const cap = exp
    ? { key: "e" + sel.i, n: exp.year, title: exp.org, tag: exp.role }
    : { key: p.slug, n: `${pad(sel.i + 1)} / ${pad(N)}`, title: p.title, tag: p.tag };
  const openCur = () => {
    if (exp) {
      if (exp.href) window.open(exp.href, "_blank", "noopener,noreferrer");
      return;
    }
    const href = hrefOf(p);
    if (p.linkType === "external") window.open(href, "_blank", "noopener,noreferrer");
    else window.location.assign(href);
  };
  const isOn = (kind: "p" | "e", i: number) => (sel.kind === kind && sel.i === i ? "on" : "");

  return (
    <section
      ref={heroRef}
      className={`hh ${serif.variable} ${instrumentSerifRoman.variable} ${wordmarkFont.variable} ${ready ? "ready" : ""} ${noGl ? "no-gl" : ""}`}
      aria-label="Introduction"
    >
      <div className="hh-fallback" aria-hidden="true" />
      <canvas ref={canvasRef} className="hh-gl" aria-hidden="true" />

      <div className="hh-top">
        <div className="hh-list hh-exp hh-rise" {...pause}>
          <p className="hh-mn hh-dim">[ Experience ]</p>
          <ul>
            {EXPERIENCE.map((e, i) => {
              const inner = (
                <>
                  <span className="k">{e.year}</span>
                  <b>
                    {e.org} <em className="hh-paren">({sentence(e.role)})</em>
                  </b>
                </>
              );
              return (
                <li
                  key={e.org}
                  className={isOn("e", i)}
                  onMouseEnter={() => setSel({ kind: "e", i })}
                  onFocus={() => setSel({ kind: "e", i })}
                >
                  {e.href ? (
                    <a className="hh-row" href={e.href} target="_blank" rel="noopener noreferrer">
                      {inner}
                    </a>
                  ) : (
                    <span className="hh-row">{inner}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
        {/* The case or role under the cursor in either list; on touch screens
            it cycles through the work and opens on tap. Decorative on
            desktop: the lists carry it. */}
        <div
          className={`hh-cap hh-rise d3 ${touch ? "tap" : ""}`}
          {...(touch
            ? {
                role: "link",
                tabIndex: 0,
                "aria-label": `Open ${cap.title}`,
                onClick: openCur,
                onKeyDown: (e: React.KeyboardEvent) => e.key === "Enter" && openCur(),
              }
            : { "aria-hidden": true })}
        >
          <div className="hh-cap-in" key={cap.key}>
            <span className="hh-mn">{cap.n}</span>
            <b>{cap.title}</b>
            <span className="hh-mn hh-dim">{cap.tag}</span>
          </div>
        </div>

        <nav className="hh-list hh-projects hh-rise d2" aria-label="Case studies" {...pause}>
          <p className="hh-mn hh-dim">[ Selected work ]</p>
          <ul>
            {projects.map((x, i) => {
              const ext = x.linkType === "external";
              const inner = (
                <>
                  <span className="k">[{pad(i + 1)}]</span>
                  <b>
                    {x.title}{" "}
                    <em className="hh-paren">
                      ({SHIPPED[x.slug] ? `Shipped ${SHIPPED[x.slug]}` : "Shipped"})
                    </em>
                  </b>
                </>
              );
              return (
                <li
                  key={x.slug}
                  className={isOn("p", i)}
                  onMouseEnter={() => setSel({ kind: "p", i })}
                  onFocus={() => setSel({ kind: "p", i })}
                >
                  {ext ? (
                    <a className="hh-row" href={hrefOf(x)} target="_blank" rel="noopener noreferrer">
                      {inner}
                    </a>
                  ) : (
                    <Link className="hh-row" href={hrefOf(x)} prefetch={false}>
                      {inner}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="hh-intro hh-rise d3">
        <p className="hh-mn">[ Product designer + engineer ]</p>
        <h1 className="hh-title">
          A decade in design and product. <em>Now I ship the whole stack.</em>
        </h1>
        <p className="hh-sub">
          From UX and systems to production code, I turn complex problems into products that
          actually ship.
        </p>
      </div>

      <p className="hh-hint hh-mn hh-rise">
        <span>Scroll &darr;</span>
      </p>

      {/* Decorative: the h1 above carries the words. */}
      <div ref={wordRef} className="hh-word" aria-hidden="true">
        <span className="hh-wm">
          {WORD.split("").map((ch, i) => (
            <i key={i} style={{ transitionDelay: `${i * 0.06}s` }}>
              {ch}
            </i>
          ))}
          <i className="dot" style={{ transitionDelay: `${WORD.length * 0.06}s` }}>
            .
          </i>
        </span>
      </div>
    </section>
  );
}
