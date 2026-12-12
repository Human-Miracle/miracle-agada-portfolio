"use client";

import * as motion from "motion/react-client";
import Image from "next/image";
import ProjectMedia from "./ProjectMedia";
import ProjectSections from "./ProjectSections";
import type { Project } from "@/lib/projects";

export default function ProjectContent({ project }: { project: Project }) {
  return (
    <div className="w-fill md:max-w-3xl lg:max-w-4xl py-12 flex flex-col gap-12 md:gap-24">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="flex flex-col gap-8"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="flex flex-col gap-4"
        >
          <h4>
            {project.title} • {project.tag}
          </h4>
          <h1>{project.heading}</h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, ease: "easeOut", delay: 0.1 }}
          className="w-full aspect-[16/9] border-1 border-foreground/10"
        >
          {project.cover ? (
            <Image
              src={project.cover}
              alt={`${project.title} cover`}
              width={2400}
              height={1350}
              sizes="(min-width: 1024px) 896px, 100vw"
              className="w-full h-full object-cover"
              priority
            />
          ) : (
            <ProjectMedia project={project} />
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, ease: "easeOut", delay: 0.2 }}
          className="flex flex-col md:flex-row gap-6 md:gap-12"
        >
          <div className="flex w-full flex-col gap-2">
            <h4 className="!opacity-100">Role</h4>
            <p>{project.role}</p>
          </div>
          <div className="flex w-full flex-col gap-2">
            <h4 className="!opacity-100">Timeline</h4>
            <p>{project.timeline}</p>
          </div>
          <div className="flex w-full flex-col gap-2">
            <h4 className="!opacity-100">Team</h4>
            <div className="flex flex-col gap-0">
              {project.team.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
          </div>
          <div className="flex w-full flex-col gap-2">
            <h4 className="!opacity-100">Skills</h4>
            <div className="flex flex-col gap-0">
              {project.skills.map((s) => (
                <p key={s}>{s}</p>
              ))}
            </div>
          </div>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, ease: "easeOut", delay: 0.3 }}
      >
        <ProjectSections project={project.slug} />
      </motion.div>
    </div>
  );
}
