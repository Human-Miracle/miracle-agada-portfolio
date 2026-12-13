import sections from "@/data/projectSections.json";
import type { Flow } from "@/components/FlowPlayer";
import type { ScreenStep } from "@/components/ScreenFlow";
import type { CardItem, JourneyRow, Stat, Persona, Shot, ProcessStep } from "@/components/CaseBlocks";
import type { UssdStep } from "@/components/UssdPhone";
import type { Illo, Mix, PhoneStep, Product } from "@/components/VantarBlocks";
import type { FigBlock } from "@/components/LegacyBlocks";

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
    | "link"
    | "ussd"
    | "personas"
    | "gallery"
    | "phone-rail"
    | "site-scroll"
    | "process"
    | "checklist"
    | "phone-flow"
    | "converter"
    | "allocation"
    | "compare"
    | "products"
    | "illustrations"
    | "fig"
    | "kk";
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
  /** For "screen-flow": the window's aspect ratio, and whether tall screens scroll. */
  ratio?: string;
  pan?: boolean;
  /** For "site-scroll": the page's address; "url" also labels screen flows. */
  url?: string;
  /** For wide "image" blocks and "site-scroll": the image's pixel size. */
  width?: number;
  height?: number;
  /** For "ussd" blocks. */
  code?: string;
  ussd?: UssdStep[];
  note?: string;
  /** For "personas", "gallery", "phone-rail" and "process" blocks. */
  personas?: Persona[];
  shots?: Shot[];
  process?: ProcessStep[];
  /** For "phone-flow" blocks. */
  phone?: PhoneStep[];
  interval?: number;
  sequence?: boolean;
  /** For "allocation", "compare", "products" and "illustrations" blocks. */
  mixes?: Mix[];
  before?: string;
  after?: string;
  products?: Product[];
  illos?: Illo[];
  /** For "kk" blocks: a KayKav case-study piece (plates, live screens, demos). */
  kk?: import("@/components/KaykavBlocks").KkBlock;
  /** For "fig" blocks: a numbered Legacy figure and its own fields. */
  fig?: FigBlock;
  /** For "cards" blocks. */
  items?: CardItem[] | Stat[];
  variant?: "pain" | "segment" | "question" | "3d" | "2d" | "warm";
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
