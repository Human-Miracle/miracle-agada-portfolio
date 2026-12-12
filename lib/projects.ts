import projectsData from "@/data/projects.json";

export type Project = {
  heading: string;
  title: string;
  tag: string;
  image: string;
  gif: string;
  slug: string;
  url?: string;
  /** Case-study header image, when it should differ from the home card's media. */
  cover?: string;
  role: string;
  timeline: string;
  team: string[];
  skills: string[];
  clickable: boolean;
  cursor: string;
  linkType: "internal" | "external";
};

export const projects = projectsData.projects as Project[];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

/** Card aspect ratios keyed by slug; everything else is 16/9. */
const ASPECT_RATIOS: Record<string, string> = {
  pokergpt: "aspect-[10/7]",
  biogenesis: "aspect-[8/5]",
  "1password": "aspect-[8/5]",
  figma: "aspect-[8/5]",
  bloc: "aspect-[8/5]",
};

/**
 * Projects whose home card reuses another project's media. Vantar's card
 * keeps the video that was in the first slot; Legacy keeps PokerGPT's.
 */
const MEDIA_ALIAS: Record<string, string> = {
  vantar: "openai",
  legacy: "pokergpt",
};

export const mediaSlug = (slug: string) => MEDIA_ALIAS[slug] ?? slug;

export const getAspectRatio = (slug: string) =>
  ASPECT_RATIOS[mediaSlug(slug)] || "aspect-[16/9]";

export const bySlugs = (slugs: string[]): Project[] =>
  slugs.map((s) => projects.find((p) => p.slug === s)).filter(Boolean) as Project[];
