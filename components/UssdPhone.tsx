"use client";

import { useEffect, useRef, useState } from "react";
import "./UssdPhone.css";

export type UssdStep = {
  /** What the network sends back. */
  msg: string;
  options?: string[];
  /** What the user types before pressing Send. */
  reply?: string;
  /** Short label for the step list. */
  label: string;
};

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
const SUB: Record<string, string> = {
  "2": "abc", "3": "def", "4": "ghi", "5": "jkl", "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz",
};

type Phase = { step: number; stage: "dial" | "loading" | "show" | "type" | "send" | "end"; typed: string };

/**
 * A feature phone that plays a USSD session: dialling the short code, each
 * menu the network sends, and the user's replies typed on the keypad.
 * Runs while on screen; the step list on the side jumps to any point.
 */
export default function UssdPhone({
  code,
  steps,
  note,
}: {
  code: string;
  steps: UssdStep[];
  note?: string;
}) {
  const [p, setP] = useState<Phase>({ step: -1, stage: "dial", typed: "" });
  const [key, setKey] = useState<string | null>(null);
  const [inView, setInView] = useState(false);
  const [reduce, setReduce] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = root.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Without motion, show the first menu and let the list drive it.
  useEffect(() => {
    if (reduce) setP({ step: 0, stage: "show", typed: "" });
  }, [reduce]);

  useEffect(() => {
    if (!inView || reduce) return;
    const press = (k: string) => {
      setKey(k);
      window.setTimeout(() => setKey(null), 140);
    };
    let t = 0;
    const go = (ms: number, fn: () => void) => (t = window.setTimeout(fn, ms));
    const { step, stage, typed } = p;
    const cur = steps[step];

    if (stage === "dial") {
      if (typed.length < code.length) {
        go(typed ? 170 : 900, () => {
          press(code[typed.length]);
          setP({ step, stage, typed: code.slice(0, typed.length + 1) });
        });
      } else go(700, () => setP({ step: 0, stage: "loading", typed: "" }));
    } else if (stage === "loading") {
      go(900, () => setP({ step, stage: "show", typed: "" }));
    } else if (stage === "show") {
      go(cur?.reply ? 1700 : 3200, () =>
        cur?.reply ? setP({ step, stage: "type", typed: "" }) : setP({ step, stage: "end", typed: "" }),
      );
    } else if (stage === "type" && cur?.reply) {
      if (typed.length < cur.reply.length) {
        go(cur.reply.length > 1 ? 110 : 300, () => {
          const ch = cur.reply![typed.length];
          if (/[0-9*#]/.test(ch)) press(ch);
          setP({ step, stage, typed: cur.reply!.slice(0, typed.length + 1) });
        });
      } else go(450, () => setP({ step, stage: "send", typed }));
    } else if (stage === "send") {
      go(350, () => setP({ step: step + 1, stage: "loading", typed: "" }));
    } else if (stage === "end") {
      go(2600, () => setP({ step: -1, stage: "dial", typed: "" }));
    }
    return () => window.clearTimeout(t);
  }, [p, inView, reduce, code, steps]);

  const cur = steps[p.step];
  const activeIdx = p.stage === "dial" ? -1 : p.step;

  return (
    <div ref={root} className="up">
      <div className="up-phone" aria-hidden="true">
        <div className="up-ear" />
        <div className="up-screen">
          <div className="up-status">
            <span>6:34</span>
            <span className="up-sig">
              <i /><i /><i /><i />
            </span>
          </div>
          <div className="up-body">
            {p.stage === "dial" && (
              <div className="up-dial">
                <span className="up-dial-label">Dial</span>
                <span className="up-dial-code">
                  {p.typed}
                  <b className="up-caret" />
                </span>
              </div>
            )}
            {p.stage === "loading" && (
              <div className="up-loading">
                <span className="up-spin" />
                USSD code running…
              </div>
            )}
            {cur && (p.stage === "show" || p.stage === "type" || p.stage === "send" || p.stage === "end") && (
              <div key={p.step} className="up-msg">
                <p className="up-text">{cur.msg}</p>
                {cur.options && (
                  <ol>
                    {cur.options.map((o) => (
                      <li key={o}>{o}</li>
                    ))}
                  </ol>
                )}
                {cur.reply && (
                  <div className={`up-input ${p.stage === "type" || p.stage === "send" ? "on" : ""}`}>
                    {p.stage === "type" || p.stage === "send" ? p.typed : ""}
                    <b className="up-caret" />
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="up-soft">
            <span>Cancel</span>
            <span className={p.stage === "send" ? "hit" : ""}>Send</span>
          </div>
        </div>
        <div className="up-brand">CLAFIYA</div>
        <div className="up-nav">
          <span className="up-call" />
          <span className="up-d" />
          <span className="up-end" />
        </div>
        <div className="up-keys">
          {KEYS.map((k) => (
            <span key={k} className={key === k ? "hit" : ""}>
              {k}
              {SUB[k] && <small>{SUB[k]}</small>}
            </span>
          ))}
        </div>
      </div>

      <div className="up-side">
        <p className="up-kicker">USSD quick overview</p>
        <ol className="up-steps">
          {steps.map((s, k) => (
            <li key={s.label} className={k === activeIdx ? "on" : k < activeIdx ? "done" : ""}>
              <button type="button" onClick={() => setP({ step: k, stage: "show", typed: "" })}>
                <em>{String(k + 1).padStart(2, "0")}</em> {s.label}
              </button>
            </li>
          ))}
        </ol>
        {note && <p className="up-note">{note}</p>}
        <p className="up-code">
          <span>Dial</span> {code}
        </p>
      </div>
    </div>
  );
}
