"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import * as motion from "motion/react-client";
import ProjectMedia from "@/components/ProjectMedia";
import HomeHero from "@/components/HomeHero";
import SelectedWorks from "@/components/SelectedWorks";
import Connect from "@/components/Connect";
import { useChatContext } from "@/components/ChatProvider";
import { bySlugs, getAspectRatio, type Project } from "@/lib/projects";

const LEFT_COLUMN = ["vantar", "govapay", "pokergpt"];
const RIGHT_COLUMN = ["kaykav", "bloc", "clafiya"];
const SINGLE_COLUMN = [
  "vantar",
  "kaykav",
  "govapay",
  "bloc",
  "pokergpt",
  "clafiya",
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

  const className =
    "group block transition-all duration-300 ease-in-out !opacity-100";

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
            <SelectedWorks
              projects={bySlugs(SINGLE_COLUMN)}
              grid={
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
              }
            />
          </motion.div>
          <Connect />
        </main>
      </div>
    </>
  );
}
