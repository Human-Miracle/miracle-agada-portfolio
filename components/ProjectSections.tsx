"use client";

import { useMemo } from "react";
import { ProjectMediaBlock, MediaSlot } from "./ProjectMediaBlock";
import { getSections, type ContentBlock } from "@/lib/projectSections";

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
      return <p key={key}>{block.content as string}</p>;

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

    // Full-width media with the caption underneath, for recordings that
    // need the whole column to be readable.
    case "wide-demo":
      return (
        <div key={key} className="w-full flex flex-col my-4">
          <MediaSlot
            content={block.content as string}
            className="overflow-clip"
            audio={block.audio}
          />
          {block.caption && (
            <h3 className="mt-4 text-sm">{block.caption as string}</h3>
          )}
          {block.subcaption && (
            <p className="mt-1 text-sm max-w-[60ch]">{block.subcaption as string}</p>
          )}
        </div>
      );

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

    default:
      return null;
  }
}

export default function ProjectSections({ project }: { project: string }) {
  const sections = useMemo(() => getSections(project), [project]);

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
