"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Instrument_Serif, JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import type { Project } from "@/lib/projects";
import "./HomeHero.css";

const mono = JetBrains_Mono({ variable: "--font-hh-mono", subsets: ["latin"], weight: ["400", "500"] });
const serif = Instrument_Serif({
  variable: "--font-hh-serif",
  subsets: ["latin"],
  weight: "400",
  style: "italic",
});
const sans = localFont({
  variable: "--font-hh-sans",
  src: "../public/fonts/Delight.woff2",
  weight: "100 900",
});

const WORD = "miracle";

/* Flowing brand gradient: black → red → orange → sand, drifting with fbm
   noise and sinking as the page scrolls. */
const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
const FRAG = `precision highp float; varying vec2 v; uniform float uT, uS, uA, uI;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<5;i++){ s += a*n(p); p = p*2.03 + 7.1; a *= .5; } return s; }
void main(){ vec2 p = v; p.x *= uA; float t = uT*.045;
  vec2 q = vec2(fbm(p*1.6 + t), fbm(p*1.6 - t + 3.7)); float f = fbm(p*1.3 + q*1.7 + vec2(0., uS*.6));
  float m = smoothstep(.44, 0., abs(v.y - .58 - uS*.3 + (f-.5)*.34)) * (.35 + .75*f) * smoothstep(0., .5, 1.-abs(v.x-.5)*1.5);
  vec3 c = mix(vec3(0.), vec3(.757,.031,.004), smoothstep(.12,.5,m)); c = mix(c, vec3(.945,.376,.004), smoothstep(.45,.78,m)); c = mix(c, vec3(.851,.765,.671), smoothstep(.8,1.05,m));
  c *= .74 * uI;
  gl_FragColor = vec4(c, 1.); }`;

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

  // The gradient is soft, so one device pixel per CSS pixel is plenty.
  const size = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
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
  const [cur, setCur] = useState(0);
  const [ready, setReady] = useState(false);
  const [noGl, setNoGl] = useState(false);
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
    if (canvasRef.current && heroRef.current) stop = startGradient(canvasRef.current, heroRef.current, reduce);
    if (!stop) setNoGl(true);
    const go = () => {
      fitWord();
      requestAnimationFrame(() => setReady(true));
    };
    if (document.fonts?.ready) document.fonts.ready.then(go);
    else go();
    return () => {
      window.removeEventListener("resize", fitWord);
      stop?.();
    };
  }, [fitWord]);

  // No hover on phones and tablets: the caption cycles, and a tap opens it.
  useEffect(() => {
    if (window.matchMedia("(hover: hover)").matches) return;
    setTouch(true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      const r = heroRef.current?.getBoundingClientRect();
      if (document.hidden || !r || r.top < -window.innerHeight * 0.6) return;
      setCur((c) => (c + 1) % N);
    }, 2800);
    return () => clearInterval(id);
  }, [N]);

  const p = projects[cur];
  const openCur = () => {
    const href = hrefOf(p);
    if (p.linkType === "external") window.open(href, "_blank", "noopener,noreferrer");
    else window.location.assign(href);
  };

  return (
    <section
      ref={heroRef}
      className={`hh ${mono.variable} ${serif.variable} ${sans.variable} ${ready ? "ready" : ""} ${noGl ? "no-gl" : ""}`}
      aria-label="Introduction"
    >
      <div className="hh-fallback" aria-hidden="true" />
      <canvas ref={canvasRef} className="hh-gl" aria-hidden="true" />

      <p className="hh-role hh-mn hh-rise">
        [ Product designer + engineer ]
        <br />
        Kaduna, Nigeria
        <br />
        {pad(N)} case studies
      </p>

      <div
        className={`hh-cap hh-rise ${touch ? "tap" : ""}`}
        aria-live="polite"
        {...(touch
          ? {
              role: "link",
              tabIndex: 0,
              "aria-label": `Open ${p.title}`,
              onClick: openCur,
              onKeyDown: (e: React.KeyboardEvent) => e.key === "Enter" && openCur(),
            }
          : {})}
      >
        <span className="hh-mn">
          {pad(cur + 1)} / {pad(N)}
        </span>
        <b>{p.title}</b>
        <span className="hh-mn hh-dim">{p.tag}</span>
      </div>

      <div className="hh-index hh-rise">
        <p className="hh-mn hh-dim">[ Index ]</p>
        <ul>
          {projects.map((x, i) => {
            const ext = x.linkType === "external";
            const inner = (
              <>
                <span className="k">[{pad(i + 1)}]</span>
                <b>{x.title}</b>
                <em>{x.tag}</em>
              </>
            );
            return (
              <li key={x.slug} className={i === cur ? "on" : ""} onMouseEnter={() => setCur(i)}>
                {ext ? (
                  <a href={hrefOf(x)} target="_blank" rel="noopener noreferrer" onFocus={() => setCur(i)}>
                    {inner}
                  </a>
                ) : (
                  <Link href={hrefOf(x)} prefetch={false} onFocus={() => setCur(i)}>
                    {inner}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <p className="hh-hint hh-mn hh-rise">
        <span>Scroll &darr;</span>
      </p>

      {/* Decorative: the page's h1 is the intro line just below the hero. */}
      <div ref={wordRef} className="hh-word" aria-hidden="true">
        <span className="hh-wm">
          {WORD.split("").map((ch, i) => (
            <i key={i} style={{ transitionDelay: `${i * 0.06}s` }}>
              {ch}
            </i>
          ))}
        </span>
      </div>
    </section>
  );
}
