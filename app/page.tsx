"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import * as motion from "motion/react-client";
import ProjectMedia from "@/components/ProjectMedia";
import HomeHero from "@/components/HomeHero";
import { useChatContext } from "@/components/ChatProvider";
import { bySlugs, getAspectRatio, type Project } from "@/lib/projects";

const LEFT_COLUMN = ["openai", "govapay", "alexa", "figma", "rbc"];
const RIGHT_COLUMN = ["kaykav", "pokergpt", "cognition", "1password", "earth"];
const SINGLE_COLUMN = [
  "openai",
  "kaykav",
  "govapay",
  "alexa",
  "pokergpt",
  "figma",
  "cognition",
  "1password",
  "earth",
  "rbc",
];

/** `href` is optional — an entry without one renders as plain text. */
const EXPERIENCE: { year: string; org: string; href?: string; role: string }[] = [
  { year: "2026", org: "Gen Financial", href: "https://vantar.co", role: "Lead Design Engineer" },
  { year: "2026", org: "Toptal", href: "https://toptal.com", role: "Senior Product Designer" },
  { year: "2025", org: "Moniepoint Group", href: "https://moniepoint.com", role: "Senior Product Designer" },
  { year: "2024", org: "Gova HQ", href: "https://www.linkedin.com/company/gova-hq/", role: "Co-founder (CPO)" },
  { year: "2023", org: "Medeloop", href: "https://medeloop.ai", role: "Senior Product Designer" },
];

function ProjectCard({
  project,
  isChatOpen,
  isSingleColumn,
}: {
  project: Project;
  isChatOpen: boolean;
  isSingleColumn: boolean;
}) {
  const aspect = getAspectRatio(project.slug);

  const inner = (
    <div className="flex flex-col gap-2">
      <div
        className={`relative w-full ${aspect} border-1 border-foreground/10 overflow-hidden box-border transition-all duration-300 ease-in-out`}
      >
        <ProjectMedia project={project} />
        <div className="absolute inset-0 bg-background/0 transition-colors duration-300 ease-in-out group-hover:bg-background/40" />
      </div>
      <div
        className={`flex flex-col justify-between gap-0.5 mt-1 transition-colors duration-300 ease-in-out ${
          isChatOpen && !isSingleColumn ? "flex-col" : "lg:flex-row"
        }`}
      >
        <h3
          className="!text-[17px] overflow-hidden !text-foreground"
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
          }}
        >
          {project.heading}
        </h3>
        <h4
          className="transition-colors duration-300 ease-in-out !text-[15px] overflow-hidden"
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
          }}
        >
          {project.title} • {project.tag}
        </h4>
      </div>
    </div>
  );

  const className = "group block transition-all duration-300 ease-in-out !opacity-100";

  if (!project.clickable) {
    return (
      <div className={className} data-cursor={project.cursor}>
        {inner}
      </div>
    );
  }

  const href =
    project.linkType === "external"
      ? project.url
      : project.url || `/projects/${project.slug}`;

  if (!href) return null;

  return (
    <Link
      href={href}
      className={className}
      data-cursor={project.cursor}
      {...(project.linkType === "external"
        ? { target: "_blank", rel: "noopener noreferrer" }
        : { prefetch: false })}
    >
      {inner}
    </Link>
  );
}

export default function Home() {
  const { isChatOpen } = useChatContext();
  const [isSingleColumn, setIsSingleColumn] = useState(false);

  useEffect(() => {
    const check = () => {
      setIsSingleColumn(
        (isChatOpen ? window.innerWidth - 360 : window.innerWidth) < 1000 ||
          window.innerWidth < 1200,
      );
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [isChatOpen]);

  return (
    <>
    <HomeHero projects={bySlugs(SINGLE_COLUMN)} />
    <div className="flex flex-col p-6 w-full items-center gap-12 font-[family-name:var(--font-geist-sans)]">
      <main className="flex flex-col w-full max-w-[1800px]">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="w-full"
        >
          <div
            className={`grid grid-cols-1 gap-12 lg:gap-6 lg:pt-20 pt-10 pb-8 w-full ${
              isSingleColumn ? "grid-cols-1" : "lg:grid-cols-2"
            }`}
          >
            <div className="flex flex-col w-full gap-4 ">
              <h1 className="max-w-[700px]">
                Product Designer + Engineer. I work from product strategy to
                production.
              </h1>
              <p className="max-w-[560px]">
                From UX and systems to production code, I turn complex problems
                into products that actually ship.
              </p>
            </div>
            <div className="flex flex-col gap-0 w-full align-bottom justify-end">
              <div className="flex flex-col gap-3 lg:gap-1 ">
                {EXPERIENCE.map((e, i) => (
                  <div key={i} className="flex gap-2 ">
                    <h4 className="w-26 min-w-26">{e.year}</h4>
                    <div className="flex flex-col lg:flex-row gap-0.5">
                      <div className="w-56 min-w-56">
                        {e.href ? (
                          <a href={e.href} target="_blank" rel="noopener noreferrer">
                            {e.org}
                          </a>
                        ) : (
                          e.org
                        )}
                      </div>
                      <p className="">{e.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Parked for now — drop the `hidden` to bring it back. The bare
              `h2` rule in globals.css is unlayered, so it outranks Tailwind's
              layered utilities; hence the `!` on the size. */}
          <h2 className="hidden !text-[64px] font-medium pt-12 lg:pt-20 pb-8">
            Selected Work
          </h2>

          <div
            className={`grid grid-cols-1 gap-6 transition-all duration-300 ease-in-out ${
              isSingleColumn ? "grid-cols-1" : "lg:grid-cols-2"
            }`}
          >
            {isSingleColumn ? (
              <div className="flex flex-col gap-6">
                {bySlugs(SINGLE_COLUMN).map((p) => (
                  <ProjectCard
                    key={p.slug}
                    project={p}
                    isChatOpen={isChatOpen}
                    isSingleColumn={isSingleColumn}
                  />
                ))}
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-6">
                  {bySlugs(LEFT_COLUMN).map((p) => (
                    <ProjectCard
                      key={p.slug}
                      project={p}
                      isChatOpen={isChatOpen}
                      isSingleColumn={isSingleColumn}
                    />
                  ))}
                </div>
                <div className="flex flex-col gap-6">
                  {bySlugs(RIGHT_COLUMN).map((p) => (
                    <ProjectCard
                      key={p.slug}
                      project={p}
                      isChatOpen={isChatOpen}
                      isSingleColumn={isSingleColumn}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </motion.div>
        <div className="p-6 py-6" />
      </main>
    </div>
    </>
  );
}
