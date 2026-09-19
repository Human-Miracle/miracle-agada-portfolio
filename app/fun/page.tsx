"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import * as motion from "motion/react-client";
import funData from "@/data/funItems.json";
import { useVideoReady } from "@/lib/useVideoReady";

type FunItem = {
  title: string;
  description: string;
  tag: string;
  image: string;
  link: string;
  data: string;
  aspectRatio?: number;
  poster?: string;
};

const ITEMS = funData.i as FunItem[];

const MOBILE_ORDER = [
  "infu",
  "Hack Western 12",
  "ASL Translator",
  "Visionary",
  "trailo",
  "init",
  "dataquest",
  "bubbl",
  "empa",
  "AI doc editor",
  "TL;DW",
  "Zensphere",
  "MiracleAI",
];
const TABLET_A = ["infu", "dataquest", "bubbl", "Zensphere", "ASL Translator", "trailo"];
const TABLET_B = ["Hack Western 12", "Visionary", "AI doc editor", "init", "TL;DW", "empa", "MiracleAI"];
const DESKTOP_A = ["infu", "AI doc editor", "bubbl", "Zensphere"];
const DESKTOP_B = ["Hack Western 12", "ASL Translator", "trailo", "TL;DW", "dataquest"];
const DESKTOP_C = ["Visionary", "init", "empa", "MiracleAI"];

const PLACEHOLDER: Record<string, string> = {
  infu: "#DFD3C2",
  "Hack Western 12": "#F5EAE9",
  "ASL Translator": "#D9CCCC",
  Visionary: "#F7D6D1",
  trailo: "#F1F1F1",
  init: "#DFDDD9",
  dataquest: "#D0C7DD",
  bubbl: "#C8CDEB",
  empa: "#E0E8EE",
  "AI doc editor": "#E3EDF8",
  "TL;DW": "#CBDEDB",
  Zensphere: "#DCCEE2",
  MiracleAI: "#B0C4B6",
};

function FunCard({ item }: { item: FunItem }) {
  const isVideo = item.image.endsWith(".mp4") || item.image.endsWith(".mov");
  const color = PLACEHOLDER[item.title] || "#f3f4f6";

  const { setVideo, ready: videoReady, markReady } = useVideoReady();
  const [imageReady, setImageReady] = useState(false);
  const isLoaded = isVideo ? videoReady : imageReady;

  // A cached image can finish before hydration, so onLoad alone never fires.
  const attachImage = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete) setImageReady(true);
  }, []);

  const fitToVideo = useCallback((v: HTMLVideoElement) => {
    const wrap = v.parentElement;
    if (wrap && v.videoWidth && v.videoHeight) {
      wrap.style.paddingTop = `${(v.videoHeight / v.videoWidth) * 100}%`;
    }
  }, []);

  const attachVideo = useCallback(
    (v: HTMLVideoElement | null) => {
      setVideo(v);
      if (v) fitToVideo(v);
    },
    [setVideo, fitToVideo],
  );

  return (
    <Link
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      prefetch={false}
      className="group block w-full transition-all duration-300 ease-in-out !opacity-100"
      data-cursor={item.data}
    >
      <div className="flex flex-col gap-2">
        <div className="relative w-full border-1 border-foreground/10 overflow-hidden transition-all duration-300 ease-in-out box-border">
          {!isLoaded && (
            <div
              className="absolute inset-0 animate-pulse"
              style={{ backgroundColor: color }}
            />
          )}
          {isVideo ? (
            <div
              className="relative w-full"
              style={{
                paddingTop:
                  item.aspectRatio && item.aspectRatio > 0
                    ? `${(1 / item.aspectRatio) * 100}%`
                    : "56.25%",
              }}
            >
              <video
                ref={attachVideo}
                src={item.image}
                muted
                autoPlay
                loop
                playsInline
                preload="metadata"
                poster={item.poster || undefined}
                className={`absolute inset-0 w-full h-full object-contain block transition-opacity duration-500 ease-in-out ${
                  isLoaded ? "opacity-100" : "opacity-0"
                }`}
                onLoadedMetadata={(e) => {
                  fitToVideo(e.currentTarget);
                  markReady();
                }}
                onLoadedData={markReady}
                onCanPlay={markReady}
                onError={markReady}
              />
            </div>
          ) : (
            <div className="relative w-full">
              <Image
                ref={attachImage}
                src={item.image}
                alt={item.title}
                className={`w-full h-auto object-cover transition-opacity duration-500 ease-in-out ${
                  isLoaded ? "opacity-100" : "opacity-0"
                }`}
                onLoad={() => setImageReady(true)}
                onError={() => setImageReady(true)}
                width={1200}
                height={675}
                sizes="(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw"
                priority={false}
              />
            </div>
          )}
          <div className="absolute inset-0 bg-background/0 transition-colors duration-300 ease-in-out group-hover:bg-background/40" />
        </div>
        <div className="flex flex-col gap-0.5 mt-1 transition-colors duration-300 ease-in-out">
          <h3 className="!text-[17px] !text-foreground">{item.description}</h3>
          <h4 className="transition-colors duration-300 ease-in-out !text-[15px]">
            {item.title} • {item.tag}
          </h4>
        </div>
      </div>
    </Link>
  );
}

function useBreakpoint() {
  const [bp, setBp] = useState<"mobile" | "tablet" | "desktop">("mobile");
  useEffect(() => {
    const check = () => {
      if (window.matchMedia("(min-width:1024px)").matches) setBp("desktop");
      else if (window.matchMedia("(min-width:768px)").matches) setBp("tablet");
      else setBp("mobile");
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);
  return bp;
}

export default function FunPage() {
  const byTitle = useMemo(() => {
    const m = new Map<string, FunItem>();
    ITEMS.forEach((i) => m.set(i.title, i));
    return m;
  }, []);
  const pick = useCallback(
    (titles: string[]) => titles.map((t) => byTitle.get(t)).filter(Boolean) as FunItem[],
    [byTitle],
  );

  const bp = useBreakpoint();
  const columns = useMemo(() => {
    if (bp === "desktop") return [pick(DESKTOP_A), pick(DESKTOP_B), pick(DESKTOP_C)];
    if (bp === "tablet") return [pick(TABLET_A), pick(TABLET_B)];
    return [pick(MOBILE_ORDER)];
  }, [bp, pick]);

  return (
    <div className="flex flex-col p-6 w-full items-center gap-12 font-[family-name:var(--font-geist-sans)]">
      <main className="flex flex-col w-full max-w-[1800px] gap-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="flex flex-col gap-8 py-8"
        >
          <h1 className="lg:w-1/2 lg:min-w-[640px]">
            I lose sleep to hackathons, design sprints, &amp; silly little side
            quests.
          </h1>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2, ease: "easeOut", delay: 0.1 }}
            className="flex flex-col md:flex-row gap-12 lg:w-2/5 lg:min-w-[640px]"
          >
            <div className="flex flex-col gap-2">
              <p>
                Design is my passion, but I make time to code cool things and
                artificialize intelligence. Currently building design communities
                and tinkering with chrome extensions.
              </p>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2, ease: "easeOut", delay: 0.1 }}
          className={`grid gap-6 ${
            bp === "desktop"
              ? "grid-cols-1 lg:grid-cols-3"
              : bp === "tablet"
                ? "grid-cols-1 md:grid-cols-2"
                : "grid-cols-1"
          }`}
        >
          {columns.map((col, i) => (
            <div key={i} className="flex flex-col gap-6">
              {col.map((item) => (
                <div key={item.title} data-video-src={item.image}>
                  <FunCard item={item} />
                </div>
              ))}
            </div>
          ))}
        </motion.div>

        <div className="p-6 py-6" />
      </main>
    </div>
  );
}
