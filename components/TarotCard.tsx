import type React from "react";
import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/lib/projects";
import "./TarotCard.css";

/**
 * A project as a tarot-style card: a cream card with thin ink rules, a
 * roman numeral, the name in serif capitals, a tinted window holding the
 * project's halftone collage illustration, the one-line pitch, and two pairs
 * of keywords either side of a small sun.
 */
type Face = { tint: string; left: [string, string]; right: [string, string] };

const FACES: Record<string, Face> = {
  vantar: { tint: "#dde3ea", left: ["Global", "Markets"], right: ["Invest", "Anywhere"] },
  kaykav: { tint: "#e8e0cf", left: ["Courses", "Creatives"], right: ["Quizzes", "Certificates"] },
  govapay: { tint: "#f1cdb4", left: ["Mobile", "Wallet"], right: ["Banked", "Unbanked"] },
  bloc: { tint: "#e2dce8", left: ["Onboarding", "Personal"], right: ["Banking", "Infrastructure"] },
  legacy: { tint: "#ebe2d4", left: ["Voice", "Memory"], right: ["Stories", "Biography"] },
  clafiya: { tint: "#d9e2d5", left: ["Healthcare", "Access"], right: ["USSD", "Community"] },
};

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

function Sparkle() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12-.6-6.2-5.8-11.4-12-12C6.2 11.4 11.4 6.2 12 0Z" fill="currentColor" />
    </svg>
  );
}

function Sun() {
  // A 16-ray wavy sun, like the minimal reference deck's emblem.
  const rays = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    const b = a + Math.PI / 16;
    const r1 = 23, r2 = 14;
    return `${i ? "L" : "M"}${(32 + r1 * Math.cos(a)).toFixed(2)} ${(32 + r1 * Math.sin(a)).toFixed(2)} L${(32 + r2 * Math.cos(b)).toFixed(2)} ${(32 + r2 * Math.sin(b)).toFixed(2)}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 64 64" width="44" height="44" aria-hidden="true" className="tc-sun">
      <path d={`${rays} Z`} fill="currentColor" />
    </svg>
  );
}

export default function TarotCard({ project, index }: { project: Project; index: number }) {
  const face = FACES[project.slug] ?? { tint: "#e8e2d8", left: [project.tag, ""], right: [project.role, ""] };
  const external = project.linkType === "external";
  const href = external ? project.url || "#" : project.url || `/projects/${project.slug}`;

  const body = (
    <div className="tc-frame">
      <div className="tc-top">
        <span className="tc-num">{ROMAN[index] ?? index + 1}</span>
        <span className="tc-name">{project.title}</span>
        <span className="tc-star">
          <Sparkle />
        </span>
      </div>
      <div className="tc-art">
        <Image
          src={`/cards/${project.slug}.webp`}
          alt=""
          width={800}
          height={800}
          sizes="(min-width: 1100px) 30vw, (min-width: 640px) 46vw, 90vw"
        />
      </div>
      <p className="tc-line">{project.heading}</p>
      <div className="tc-foot">
        <span className="tc-kw">
          {face.left[0]}
          <br />
          {face.left[1]}
        </span>
        <span className="tc-emblem">
          <Sun />
        </span>
        <span className="tc-kw tc-kw-r">
          {face.right[0]}
          <br />
          {face.right[1]}
        </span>
      </div>
    </div>
  );

  const common = {
    className: "tc",
    style: { "--tc-tint": face.tint } as React.CSSProperties,
    "data-cursor": project.cursor,
    "aria-label": `${project.title}: ${project.heading}`,
  };
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" {...common}>
      {body}
    </a>
  ) : (
    <Link href={href} prefetch={false} {...common}>
      {body}
    </Link>
  );
}
