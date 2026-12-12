import sections from "@/data/projectSections.json";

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
    | "wide-demo"
    | "double-demo"
    | "2col-demo"
    | "bullet-list";
  content: string | string[];
  caption?: string | string[];
  subcaption?: string | string[];
  border?: boolean;
  audio?: boolean;
};

export type ProjectSection = {
  id: string;
  title: string;
  content: ContentBlock[];
};

const data = sections as unknown as Record<string, ProjectSection[]>;

export const getSections = (slug: string): ProjectSection[] => data[slug] || [];
