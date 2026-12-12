"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

/**
 * Light / dark switch. Dark is the default; the choice is kept in
 * localStorage and applied before paint by the script in app/layout.tsx.
 */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const [dark, setDark] = useState(true);

  useEffect(() => {
    setDark(document.documentElement.dataset.theme !== "light");
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    const root = document.documentElement;
    if (next) delete root.dataset.theme;
    else root.dataset.theme = "light";
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggle}
      className={`relative inline-flex h-[34px] w-[68px] shrink-0 items-center justify-between rounded-full border border-foreground/25 px-[9px] text-foreground transition-colors duration-200 hover:border-foreground/60 ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute top-[3px] left-[3px] h-[26px] w-[26px] rounded-full bg-foreground transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
        style={{ transform: dark ? "translateX(34px)" : "translateX(0)" }}
      />
      <Sun
        aria-hidden="true"
        size={14}
        strokeWidth={1.8}
        className={`relative z-[1] transition-colors duration-300 ${dark ? "text-foreground/45" : "text-background"}`}
      />
      <Moon
        aria-hidden="true"
        size={14}
        strokeWidth={1.8}
        className={`relative z-[1] transition-colors duration-300 ${dark ? "text-background" : "text-foreground/45"}`}
      />
    </button>
  );
}
