"use client";

import HomeHero from "@/components/HomeHero";
import SelectedWorks from "@/components/SelectedWorks";
import Connect from "@/components/Connect";
import TarotCard from "@/components/TarotCard";
import { bySlugs } from "@/lib/projects";

const SINGLE_COLUMN = [
  "vantar",
  "kaykav",
  "govapay",
  "bloc",
  "legacy",
  "clafiya",
];

export default function Home() {
  return (
    <>
      <HomeHero projects={bySlugs(SINGLE_COLUMN)} />
      <div className="flex flex-col p-6 w-full items-center gap-12 font-[family-name:var(--font-geist-sans)]">
        <main className="flex flex-col w-full max-w-[1800px]">
          <div className="fade-in w-full">
            <SelectedWorks
              projects={bySlugs(SINGLE_COLUMN)}
              grid={
                <div className="tc-grid">
                  {bySlugs(SINGLE_COLUMN).map((p, i) => (
                    <TarotCard key={p.slug} project={p} index={i} />
                  ))}
                </div>
              }
            />
          </div>
          <Connect />
        </main>
      </div>
    </>
  );
}
