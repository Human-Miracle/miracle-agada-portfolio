"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUp } from "lucide-react";

/** The element that actually scrolls: pages scroll inside an inner div. */
function scrollParent(el: HTMLElement | null): HTMLElement | Window {
  let node = el?.parentElement ?? null;
  while (node) {
    const oy = getComputedStyle(node).overflowY;
    if ((oy === "auto" || oy === "scroll") && node.scrollHeight > node.clientHeight) return node;
    node = node.parentElement;
  }
  return window;
}

/**
 * Phones only: once you scroll into a case study, a floating "Back" pill
 * sits bottom left and a back-to-top button bottom right.
 */
export default function FloatingCaseNav() {
  const ref = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLElement | Window | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const target = scrollParent(ref.current);
    scroller.current = target;
    const top = () => (target instanceof Window ? target.scrollY : target.scrollTop);
    const onScroll = () => setShown(top() > 280);
    onScroll();
    target.addEventListener("scroll", onScroll, { passive: true });
    return () => target.removeEventListener("scroll", onScroll);
  }, []);

  const toTop = () => {
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scroller.current?.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
  };

  const base =
    "pointer-events-auto flex items-center justify-center bg-foreground text-background shadow-[0_8px_24px_rgb(0_0_0/0.28)] transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]";
  const vis = shown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none";

  return (
    <div
      ref={ref}
      className="md:hidden fixed inset-x-0 z-40 flex items-center justify-between px-4 pointer-events-none"
      style={{ bottom: "calc(16px + env(safe-area-inset-bottom))" }}
    >
      <Link
        href="/"
        aria-label="Back to all work"
        tabIndex={shown ? 0 : -1}
        className={`${base} ${vis} h-12 gap-2 rounded-full pl-4 pr-5 text-[15px] font-medium !text-background hover:!text-background !no-underline hover:!opacity-100`}
      >
        <ArrowLeft size={18} strokeWidth={2} aria-hidden="true" />
        Back
      </Link>
      <button
        type="button"
        onClick={toTop}
        aria-label="Back to top"
        tabIndex={shown ? 0 : -1}
        className={`${base} ${vis} h-12 w-12 rounded-full`}
      >
        <ArrowUp size={18} strokeWidth={2} aria-hidden="true" />
      </button>
    </div>
  );
}
