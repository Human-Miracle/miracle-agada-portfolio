"use client";

import { useCallback, useEffect, useState } from "react";
import NavLink from "./NavLink";
import type { ProjectSection } from "@/lib/projectSections";

function ArrowBack() {
  return (
    <svg
      className="group-hover:!opacity-100"
      focusable="false"
      aria-hidden="true"
      viewBox="0 0 24 24"
      style={{ fontSize: 18, width: "1em", height: "1em", fill: "currentColor" }}
    >
      <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20z" />
    </svg>
  );
}

export default function ProjectSidebar({
  sections,
}: {
  sections: Pick<ProjectSection, "id" | "title">[];
}) {
  const [active, setActive] = useState("");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-10px 0px -90% 0px", threshold: 0 },
    );
    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [sections]);

  const scrollTo = useCallback((id: string) => {
    setTimeout(() => {
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: "smooth", block: "start", inline: "nearest" });
    }, 100);
  }, []);

  return (
    <aside className="md:sticky md:top-[max(var(--nav-offset,0px),var(--kk-rail,0px))] md:transition-[top] md:duration-300 md:h-fit px-0 pt-12 pb-0 md:py-12 min-w-40">
      <NavLink href="/">
        <div className="flex items-center gap-2 hover:!opacity-100 group">
          <ArrowBack />
          Back
        </div>
      </NavLink>
      <nav className="mt-8 hidden md:block">
        <div className="flex flex-col items-start gap-2">
          {sections.map((s) => (
            <button
              key={s.id}
              className={`flex items-start transition-colors cursor-pointer text-left ${
                active === s.id
                  ? "!text-foreground"
                  : "hover:text-foreground opacity-50"
              }`}
              onClick={(e) => {
                e.preventDefault();
                scrollTo(s.id);
              }}
            >
              {s.title}
            </button>
          ))}
        </div>
      </nav>
    </aside>
  );
}
