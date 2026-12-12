"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useInView } from "react-intersection-observer";
import type { Project } from "@/lib/projects";

const PLACEHOLDER_COLORS: Record<string, string> = {
  pokergpt: "#DDD0FC50",
  "1password": "#1A316E50",
  openai: "#E98D3450",
  rbc: "#E8F2FB",
  linkedin: "#0B66C250",
  chattin: "#D9755550",
  biogenesis: "#E8F2FB50",
  figma: "#D0A8D850",
  bloc: "#1E3A8A50",
  cognition: "#007FFF50",
  kaykav: "#2B5A9A50",
  govapay: "#5B3FD950",
  clafiya: "#1D4ED850",
};

const VIDEO_SLUGS = new Set([
  "pokergpt",
  "1password",
  "openai",
  "figma",
  "bloc",
  "clafiya",
]);

const IMAGE_SLUGS = new Set([
  "rbc",
  "chattin",
  "biogenesis",
  "linkedin",
  "hackwestern",
  "cognition",
  "kaykav",
  "govapay",
]);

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
  // Start fetching a card's media just before it scrolls into view, then keep it.
  const { ref, inView } = useInView({ rootMargin: "300px 0px" });
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (inView) setArmed(true);
  }, [inView]);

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

  // Pause off-screen card videos so they stop decoding (and downloading).
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !armed) return;
    if (inView) v.play().catch(() => {});
    else v.pause();
  }, [inView, armed]);

  const play = useCallback(() => {
    videoRef.current
      ?.play()
      .catch((e) => console.warn(`Failed to play video for ${project.slug}:`, e));
  }, [project.slug]);

  const onCanPlay = useCallback(() => {
    const v = videoRef.current;
    if (v && v.readyState >= 3) setLoaded(true);
  }, []);

  const onLoad = useCallback(() => setLoaded(true), []);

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
                  ref={videoRef}
                  src={armed ? paths.video : undefined}
                  className={`w-full h-full object-cover scale-102 transition-opacity duration-500 ease-in-out ${
                    loaded ? "opacity-100" : "opacity-0"
                  }`}
                  loop
                  muted
                  autoPlay
                  playsInline
                  data-inline-autoplay
                  preload={armed ? "auto" : "none"}
                  onLoadedData={play}
                  onCanPlay={onCanPlay}
                  onError={onError}
                  aria-label={`Video preview for ${project.title}`}
                  style={{ backgroundColor: color }}
                />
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
                    sizes="(min-width: 1200px) 45vw, 100vw"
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
