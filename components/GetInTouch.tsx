"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/** Outline pill in the navbar that jumps to the Connect section. */
export default function GetInTouch({ compact = false, className = "" }: { compact?: boolean; className?: string }) {
  return (
    <Link
      href="/#connect"
      prefetch={false}
      className={`inline-flex shrink-0 items-center rounded-full border border-foreground/35 font-medium !text-foreground transition-colors duration-200 hover:border-foreground hover:bg-foreground hover:!text-background ${
        compact
          ? "h-[34px] px-3.5 text-[13px]"
          : "h-[38px] px-5 text-[14px]"
      } ${className}`}
    >
      Get in touch
    </Link>
  );
}

const fmt = () =>
  new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Lagos",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(new Date());

/** Live Kaduna time: a white dot and {GMT+1 + 4:03:00 PM}. */
export function LocalClock({ className = "" }: { className?: string }) {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    setTime(fmt());
    const id = setInterval(() => setTime(fmt()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span
      className={`items-center gap-3 font-mono text-[12.5px] tracking-[0.04em] text-foreground/85 tabular-nums ${className}`}
      aria-label={time ? `Local time in Kaduna, ${time}` : undefined}
    >
      <span aria-hidden="true" className="h-[9px] w-[9px] rounded-full bg-foreground" />
      <span aria-hidden="true" className="min-w-[19ch]">
        {"{"}GMT+1 + {time ?? "--:--:-- --"}
        {"}"}
      </span>
    </span>
  );
}
