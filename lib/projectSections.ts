import sections from "@/data/projectSections.json";
import type { Flow } from "@/components/FlowPlayer";
import type { ScreenStep } from "@/components/ScreenFlow";
import type { CardItem, JourneyRow, Stat } from "@/components/CaseBlocks";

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
    | "bullet-list"
    | "screen-flow"
    | "cards"
    | "journey"
    | "stats"
    | "link";
  content: string | string[];
  caption?: string | string[];
  subcaption?: string | string[];
  border?: boolean;
  audio?: boolean;
  /** For "image" blocks: run past the column and open full size on click. */
  wide?: boolean;
  /** For "flow" blocks: the routes the player steps through. */
  flows?: Flow[];
  /** For "screen-flow" blocks: the desktop screens, in order, and a label. */
  steps?: ScreenStep[];
  label?: string;
  /** For "cards" blocks. */
  items?: CardItem[] | Stat[];
  variant?: "pain" | "segment";
  /** For "journey" blocks. */
  rows?: JourneyRow[];
};

export type ProjectSection = {
  id: string;
  title: string;
  content: ContentBlock[];
};

const data = sections as unknown as Record<string, ProjectSection[]>;

export const getSections = (slug: string): ProjectSection[] => data[slug] || [];
