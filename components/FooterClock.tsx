"use client";

import { useEffect, useState } from "react";

/** The current time in Kaduna (WAT), updated every few seconds. */
export default function FooterClock() {
  const [t, setT] = useState("--:--");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Africa/Lagos",
    });
    const tick = () => setT(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 5000);
    return () => clearInterval(id);
  }, []);
  return <span className="ft-clock">{t}</span>;
}
