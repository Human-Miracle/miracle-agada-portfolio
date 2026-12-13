"use client";

import { ProjectMediaBlock, MediaSlot } from "./ProjectMediaBlock";
import dynamic from "next/dynamic";
import WideImage from "./WideImage";
import {
  Checklist,
  Gallery,
  Journey,
  NoteCards,
  Personas,
  PhoneRail,
  Process,
  SiteScroll,
  Stats,
  TextLink,
  type CardItem,
  type Stat,
} from "./CaseBlocks";
import { Rich } from "./Rich";

/* Blocks that belong to one case study load only on that case study's page,
   so no page downloads another project's code and styles. They still render
   on the server, so the HTML is complete before any of this arrives. */
const FlowPlayer = dynamic(() => import("./FlowPlayer"));
const ScreenFlow = dynamic(() => import("./ScreenFlow"));
const UssdPhone = dynamic(() => import("./UssdPhone"));
const Allocation = dynamic(() => import("./VantarBlocks").then((m) => m.Allocation));
const Compare = dynamic(() => import("./VantarBlocks").then((m) => m.Compare));
const Converter = dynamic(() => import("./VantarBlocks").then((m) => m.Converter));
const Illustrations = dynamic(() => import("./VantarBlocks").then((m) => m.Illustrations));
const PhoneFlow = dynamic(() => import("./VantarBlocks").then((m) => m.PhoneFlow));
const ProductGrid = dynamic(() => import("./VantarBlocks").then((m) => m.ProductGrid));
const LegacyFig = dynamic(() => import("./LegacyBlocks").then((m) => m.LegacyFig));
const KaykavBlock = dynamic(() => import("./KaykavBlocks"));
import type { ContentBlock, ProjectSection } from "@/lib/projectSections";

function renderBlock(block: ContentBlock, key: number) {
  switch (block.type) {
    case "h2":
      return (
        <h2 key={key} className="-mb-2">
          {block.content as string}
        </h2>
      );
    case "h3":
      return (
        <h3 key={key} className="!opacity-100 mt-4 -mb-3">
          {block.content as string}
        </h3>
      );
    case "h4":
      return (
        <h4 key={key} className="!opacity-100 mt-8">
          {block.content as string}
        </h4>
      );
    case "p":
      return (
        <p key={key}>
          <Rich text={block.content as string} />
        </p>
      );

    case "bullet-list": {
      const items = block.content as string[];
      return (
        <div key={key} className="flex w-full flex-col md:flex-row gap-6 mt-2 ">
          {items.map((item, i) =>
            i % 2 === 0 ? (
              <div key={i} className="flex flex-col gap-1 w-full ">
                <h3>{item}</h3>
                <p>{items[i + 1]}</p>
              </div>
            ) : null,
          )}
        </div>
      );
    }

    case "image":
      if (block.wide)
        return (
          <WideImage
            key={key}
            src={block.content as string}
            caption={block.caption as string}
            width={block.width}
            height={block.height}
          />
        );
      return (
        <div key={key} className="w-full">
          <ProjectMediaBlock
            src={block.content as string}
            className="object-contain"
            border={false}
          />
          {block.caption && (
            <p className="mt-2 text-sm">{block.caption as string}</p>
          )}
        </div>
      );

    case "divider":
      return (
        <div key={key} className="h-[1px] w-full bg-foreground/10 mt-16 mb-8" />
      );

    case "video":
      return (
        <div key={key} className="w-full">
          <MediaSlot
            content={block.content as string}
            className="object-contain"
            border={block.border !== false}
            audio={block.audio}
          />
        </div>
      );

    case "quote":
      return (
        <div key={key} className="w-full">
          <h3 className="italic py-0 my-6 pl-4 border-l-2 border-foreground-light">
            {block.content as string}
          </h3>
        </div>
      );

    case "demo":
      return (
        <div key={key} className="w-full flex gap-6 my-4 items-center">
          <div className="grid grid-cols-1 md:grid-cols-[60%_auto] md:gap-8 md:items-end">
            <div className="md:hidden flex flex-col pb-6">
              {block.caption && (
                <h3 className="mt-2 text-sm line-height-0.5">
                  {block.caption as string}
                </h3>
              )}
              {block.subcaption && (
                <p className=" md:block mt-1 text-sm">
                  {block.subcaption as string}
                </p>
              )}
            </div>
            <MediaSlot
              content={block.content as string}
              className="overflow-clip"
              audio={block.audio}
            />
            <div className="flex flex-col h-fit">
              {block.caption && (
                <h3 className="hidden md:block mt-2 text-sm line-height-0.5">
                  {block.caption as string}
                </h3>
              )}
              {block.subcaption && (
                <p className="hidden md:block mt-1 text-sm">
                  {block.subcaption as string}
                </p>
              )}
            </div>
          </div>
        </div>
      );

    // Interactive step-through of a product flow (phone, notes, rail).
    case "flow":
      return block.flows?.length ? (
        <FlowPlayer key={key} flows={block.flows} caption={block.caption as string} />
      ) : null;

    case "double-demo": {
      const items = block.content as string[];
      return (
        <div
          key={key}
          className="w-full flex flex-col md:flex-row gap-6 items-end my-2"
        >
          <div className="grid grid-cols-2 gap-6 md:gap-5 w-full md:w-1/2">
            <div className="w-full flex flex-col h-fit justify-start gap-4">
              <MediaSlot content={items[0] || ""} audio={block.audio} />
            </div>
            <div className="w-full flex flex-col h-fit justify-start gap-4">
              <MediaSlot content={items[1] || ""} audio={block.audio} />
            </div>
          </div>
          <div className="flex w-full md:w-1/3 flex-col h-fit pb-8 md:pb-0">
            {block.caption && (
              <h3 className="mt-2 text-sm line-height-0.5">
                {block.caption as string}
              </h3>
            )}
            {block.subcaption && (
              <p className="mt-1 text-sm">{block.subcaption as string}</p>
            )}
          </div>
        </div>
      );
    }

    case "2col-demo": {
      const items = block.content as string[];
      const captions = (block.caption as string[]) || [];
      const subcaptions = (block.subcaption as string[]) || [];
      return (
        <div key={key} className="w-full flex gap-6 items-center">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            {[0, 1].map((i) => (
              <div
                key={i}
                className="w-full flex flex-col h-fit justify-start gap-4 mb-2"
              >
                <MediaSlot content={items[i] || ""} audio={block.audio} />
                <div className="flex flex-col h-fit w-full">
                  {captions[i] && <h3 className="mt-1 text-sm">{captions[i]}</h3>}
                  {subcaptions[i] && (
                    <p className="mt-1 text-sm">{subcaptions[i]}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // Desktop flow, screen by screen in a browser frame.
    case "screen-flow":
      return block.steps?.length ? (
        <ScreenFlow
          key={key}
          label={block.label || ""}
          steps={block.steps}
          caption={block.caption as string}
          url={block.url}
          ratio={block.ratio}
          pan={block.pan}
        />
      ) : null;

    case "cards":
      return (
        <NoteCards
          key={key}
          items={(block.items as CardItem[]) || []}
          variant={block.variant as "pain" | "segment" | "question" | undefined}
          heading={(block.content as string) || undefined}
        />
      );

    case "journey":
      return <Journey key={key} rows={block.rows || []} />;

    case "stats":
      return <Stats key={key} items={(block.items as Stat[]) || []} />;

    case "link":
      return (
        <TextLink key={key} href={block.content as string} label={block.caption as string} />
      );

    case "ussd":
      return block.ussd?.length ? (
        <UssdPhone key={key} code={block.code || ""} steps={block.ussd} note={block.note} />
      ) : null;

    case "personas":
      return <Personas key={key} items={block.personas || []} />;

    case "gallery":
      return <Gallery key={key} items={block.shots || []} caption={block.caption as string} />;

    case "phone-rail":
      return <PhoneRail key={key} items={block.shots || []} caption={block.caption as string} />;

    case "site-scroll":
      return (
        <SiteScroll
          key={key}
          src={block.content as string}
          url={block.url || ""}
          caption={block.caption as string}
          ratio={block.width && block.height ? block.height / block.width : 4}
        />
      );

    case "process":
      return <Process key={key} items={block.process || []} />;

    case "checklist":
      return (
        <Checklist
          key={key}
          items={(block.items as unknown as string[]) || []}
          heading={(block.content as string) || undefined}
        />
      );

    case "phone-flow":
      return block.phone?.length ? (
        <PhoneFlow
          key={key}
          label={block.label || ""}
          steps={block.phone}
          interval={block.interval}
          sequence={block.sequence}
          caption={block.caption as string}
          tone={block.variant === "warm" ? "warm" : undefined}
        />
      ) : null;

    case "converter":
      return <Converter key={key} />;

    case "allocation":
      return <Allocation key={key} mixes={block.mixes || []} caption={block.caption as string} />;

    case "compare":
      return block.before && block.after ? (
        <Compare
          key={key}
          before={block.before}
          after={block.after}
          caption={block.caption as string}
          ratio={block.ratio}
        />
      ) : null;

    case "products":
      return <ProductGrid key={key} items={block.products || []} />;

    case "fig":
      return block.fig ? <LegacyFig key={key} fig={block.fig} /> : null;

    case "kk":
      return block.kk ? <KaykavBlock key={key} b={block.kk} /> : null;

    case "illustrations":
      return (
        <Illustrations
          key={key}
          items={block.illos || []}
          variant={block.variant === "2d" ? "2d" : "3d"}
          caption={block.caption as string}
        />
      );

    default:
      return null;
  }
}

// Sections arrive as a prop from the server page, so each case study ships
// only its own content instead of the whole projectSections.json.
export default function ProjectSections({ sections }: { sections: ProjectSection[] }) {

  return (
    <div className="flex flex-col gap-12">
      {sections.map((section) => (
        <section key={section.id} id={section.id} className="flex flex-col gap-4">
          <h4 className="!opacity-100 mb-1">{section.title}</h4>
          {section.content.map((block, i) => renderBlock(block, i))}
        </section>
      ))}
    </div>
  );
}
