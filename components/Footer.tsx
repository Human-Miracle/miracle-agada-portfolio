"use client";

import { useEffect, useRef, useState } from "react";
import { Heart, Mail } from "lucide-react";
import NavLink from "./NavLink";

export default function Footer() {
  const [showToast, setShowToast] = useState(false);
  const hideToastRef = useRef<number | null>(null);
  const [toastVisible, setToastVisible] = useState(false);
  const fadeToastRef = useRef<number | null>(null);
  const [liked, setLiked] = useState(false);
  const [animating, setAnimating] = useState(false);

  useEffect(
    () => () => {
      if (hideToastRef.current) window.clearTimeout(hideToastRef.current);
      if (fadeToastRef.current) window.clearTimeout(fadeToastRef.current);
    },
    [],
  );

  const copyEmail = () => {
    navigator.clipboard.writeText("rachelc0715@gmail.com").catch(() => {});
    setShowToast(true);
    requestAnimationFrame(() => setToastVisible(true));
    if (hideToastRef.current) window.clearTimeout(hideToastRef.current);
    if (fadeToastRef.current) window.clearTimeout(fadeToastRef.current);
    fadeToastRef.current = window.setTimeout(() => setToastVisible(false), 1000);
    hideToastRef.current = window.setTimeout(() => setShowToast(false), 1200);
  };

  return (
    <footer className="w-full flex items-center justify-center px-6 py-5 border-t border-foreground/10">
      <div className="flex flex-col md:flex-row w-full items-start md:items-center justify-between gap-6 max-w-[1800px]">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
          <span>
            <h4 className="font-bold">Designed + Coded with </h4>
          </span>
          <button
            onClick={() => {
              setLiked(!liked);
              setAnimating(true);
              setTimeout(() => setAnimating(false), 600);
            }}
            className="group relative inline-flex items-center justify-center p-1 transition-all duration-200 hover:scale-110 active:scale-95 focus:outline-none"
            aria-label={liked ? "Unlike" : "Like"}
          >
            {animating && liked && (
              <span className="absolute top-1/2 left-1/2 w-6 h-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary opacity-20 animate-ping" />
            )}
            <Heart
              className={`w-[15px] h-[15px] transition-all duration-300 transform ${
                liked
                  ? "text-primary fill-primary"
                  : "text-foreground-light hover:text-primary"
              } relative z-10 heart-hover`}
              style={{
                animation: animating
                  ? liked
                    ? "heartbeat 0.6s ease-in-out, heartRotateY 0.6s ease-in-out"
                    : "heartbeat 0.6s ease-in-out"
                  : "none",
              }}
            />
          </button>
          <span>
            <h4>by Miracle</h4>
          </span>
        </div>

        <div className="flex flex-row items-end gap-3 md:gap-8 w-full md:w-fit justify-between">
          <div className="flex flex-col md:flex-row md:flex-wrap items-start md:items-center gap-3 md:gap-8">
            <NavLink href="https://www.linkedin.com/in/rachel-jiayi-chen/">
              Linkedin
            </NavLink>

            <div className="relative inline-flex md:static">
              <button
                onClick={copyEmail}
                data-cursor="email"
                className="hover:!opacity-100 opacity-60 text-foreground font-mono text-start"
              >
                EMAIL
              </button>
              {showToast && (
                <div
                  className="absolute -top-9 -left-1 md:hidden z-10"
                  aria-live="polite"
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      background: "var(--primary)",
                      color: "#fff",
                      borderRadius: 32,
                      width: 154,
                      height: 30,
                      fontWeight: 500,
                      fontSize: "0.875rem",
                      padding: "0 10px",
                      userSelect: "none",
                      whiteSpace: "nowrap",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                      transition:
                        "width 0.2s ease-out, height 0.2s ease-out, border-radius 0.2s ease-out, gap 0.2s ease-out, box-shadow 0.2s ease-out, color 0.2s ease-out, transform 0.1s ease-out, padding 0.2s ease-out, opacity 0.2s ease-out",
                      opacity: toastVisible ? 1 : 0,
                    }}
                  >
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        marginRight: 8,
                        width: 16,
                        overflow: "hidden",
                      }}
                    >
                      <Mail style={{ width: 16, height: 16 }} />
                    </span>
                    <span className="font-mono">EMAIL COPIED!</span>
                  </div>
                </div>
              )}
            </div>

            <NavLink href="https://x.com/racheljychen">X</NavLink>
            <NavLink href="https://github.com/rachelchxn">Github</NavLink>
            <NavLink href="https://devpost.com/rachelc0715">Devpost</NavLink>
          </div>
        </div>
      </div>
    </footer>
  );
}
