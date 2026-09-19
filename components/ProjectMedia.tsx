"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useInView } from "react-intersection-observer";
import type { Project } from "@/lib/projects";
import { videoHasFrame } from "@/lib/useVideoReady";

const PLACEHOLDER_COLORS: Record<string, string> = {
  earth: "#7AAEE950",
  pokergpt: "#DDD0FC50",
  "1password": "#1A316E50",
  openai: "#E98D3450",
  rbc: "#E8F2FB",
  linkedin: "#0B66C250",
  chattin: "#D9755550",
  biogenesis: "#E8F2FB50",
  figma: "#D0A8D850",
  alexa: "#00144550",
  cognition: "#007FFF50",
};

const VIDEO_SLUGS = new Set([
  "earth",
  "pokergpt",
  "1password",
  "openai",
  "figma",
  "alexa",
]);

const IMAGE_SLUGS = new Set([
  "rbc",
  "chattin",
  "biogenesis",
  "linkedin",
  "hackwestern",
  "cognition",
]);

const videoCache = new Map<string, HTMLVideoElement>();

type MediaKind = "loading" | "video" | "image" | "fallback";

export default function ProjectMedia({
  project,
  className = "",
}: {
  project: Project;
  className?: string;
}) {
  const [kind, setKind] = useState<MediaKind>("loading");
  const [loaded, setLoaded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [revealed, setRevealed] = useState(false);
  const { ref, inView } = useInView();

  const color = PLACEHOLDER_COLORS[project.slug];

  const paths = useMemo(
    () => ({
      video: `/projects/${project.slug}/${project.slug}.mp4`,
      image: `/projects/${project.slug}/${project.slug}.png`,
    }),
    [project.slug],
  );

  const resolved: MediaKind = useMemo(
    () =>
      VIDEO_SLUGS.has(project.slug)
        ? "video"
        : IMAGE_SLUGS.has(project.slug)
          ? "image"
          : "fallback",
    [project.slug],
  );

  useEffect(() => setKind(resolved), [resolved]);

  // Warm the video's metadata before it scrolls in so the first frame
  // doesn't flash the placeholder colour.
  useEffect(() => {
    if (resolved !== "video" || !inView) return;
    const src = paths.video;
    const preload = videoCache.has(src)
      ? Promise.resolve(videoCache.get(src))
      : new Promise<HTMLVideoElement>((resolve, reject) => {
          const v = document.createElement("video");
          v.src = src;
          v.muted = true;
          v.preload = "metadata";
          v.playsInline = true;
          v.load();
          v.onloadedmetadata = () => {
            videoCache.set(src, v);
            resolve(v);
          };
          v.onerror = () => reject(new Error(`Failed to preload video: ${src}`));
        });

    preload.catch((e) => {
      console.warn(`Failed to preload video for ${project.slug}:`, e);
      setKind(IMAGE_SLUGS.has(project.slug) ? "image" : "fallback");
    });
  }, [resolved, paths.video, project.slug, inView]);

  const play = useCallback(() => {
    setLoaded(true);
    videoRef.current
      ?.play()
      .catch((e) => console.warn(`Failed to play video for ${project.slug}:`, e));
  }, [project.slug]);

  const onCanPlay = useCallback(() => setLoaded(true), []);

  const onLoad = useCallback(() => setLoaded(true), []);

  const attachVideo = useCallback((video: HTMLVideoElement | null) => {
    videoRef.current = video;
    if (videoHasFrame(video)) setLoaded(true);
  }, []);

  const onError = useCallback(() => {
    console.warn(`Media failed to load for ${project.slug}`);
    setLoaded(true);
  }, [project.slug]);

  useEffect(() => setRevealed(loaded), [loaded]);

  return (
    <div
      ref={ref}
      className={`relative w-full h-full overflow-hidden ${className}`}
      role="img"
      aria-label={`Project thumbnail for ${project.title}`}
    >
      {(() => {
        switch (kind) {
          case "video":
            return (
              <>
                {!loaded && (
                  <div
                    className="absolute inset-0 animate-pulse"
                    style={{ backgroundColor: color, opacity: 0.3 }}
                    aria-label="Loading video preview"
                  />
                )}
                <video
                  ref={attachVideo}
                  className={`w-full h-full object-cover scale-102 transition-opacity duration-500 ease-in-out ${
                    loaded ? "opacity-100" : "opacity-0"
                  }`}
                  loop
                  muted
                  autoPlay
                  playsInline
                  data-inline-autoplay
                  preload="metadata"
                  onLoadedData={play}
                  onCanPlay={onCanPlay}
                  onError={onError}
                  aria-label={`Video preview for ${project.title}`}
                  style={{ backgroundColor: color }}
                >
                  <source src={paths.video} type="video/mp4" />
                </video>
                <div
                  className="absolute inset-0 transition-opacity duration-500 ease-in-out pointer-events-none"
                  style={{
                    backgroundColor: color,
                    opacity: revealed ? 0 : 1,
                    zIndex: 10,
                  }}
                />
              </>
            );
          case "image":
            return (
              <>
                {!loaded && (
                  <div
                    className="absolute inset-0 animate-pulse"
                    style={{ backgroundColor: color, opacity: 0.3 }}
                    aria-label="Loading image preview"
                  />
                )}
                <div
                  className="absolute inset-0 transition-opacity duration-500"
                  style={{ backgroundColor: color, opacity: loaded ? 1 : 0.25 }}
                >
                  <Image
                    src={paths.image}
                    alt={`Preview image for ${project.title}`}
                    fill
                    className={`object-cover scale-102 transition-opacity duration-500 ${
                      loaded ? "opacity-100" : "opacity-0"
                    }`}
                    onLoad={onLoad}
                    onError={onError}
                  />
                </div>
              </>
            );
          case "fallback":
            return (
              <div
                className="absolute inset-0 flex items-center justify-center"
                style={{ backgroundColor: color, opacity: 0.25 }}
                aria-label={`Color placeholder for ${project.title}`}
              >
                <div className="text-white/50 text-sm font-medium">
                  {project.title}
                </div>
              </div>
            );
          default:
            return (
              <div
                className="absolute inset-0 animate-pulse transition-all duration-500 ease-out"
                style={{ backgroundColor: color, opacity: 0.25 }}
                aria-label="Loading project preview"
              />
            );
        }
      })()}
    </div>
  );
}
