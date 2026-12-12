import sections from "@/data/projectSections.json";
import type { Flow } from "@/components/FlowPlayer";

export type ContentBlock = {
  type:
    | "h2"
    | "h3"
    | "h4"
    | "p"
    | "image"
    | "video"
    | "quote"
    | "divider"
    | "demo"
    | "flow"
    | "double-demo"
    | "2col-demo"
    | "bullet-list";
  content: string | string[];
  caption?: string | string[];
  subcaption?: string | string[];
  border?: boolean;
  audio?: boolean;
  /** For "image" blocks: run past the column and open full size on click. */
  wide?: boolean;
  /** For "flow" blocks: the routes the player steps through. */
  flows?: Flow[];
};

export type ProjectSection = {
  id: string;
  title: string;
  content: ContentBlock[];
};

const data = sections as unknown as Record<string, ProjectSection[]>;

export const getSections = (slug: string): ProjectSection[] => data[slug] || [];
