"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useInView } from "react-intersection-observer";

/** Inline video with hover controls; shows play/replay/mute once it's long enough to warrant them. */
function VideoBlock({
  src,
  className = "",
  border = true,
  onLoad,
  audio = false,
}: {
  src: string;
  className?: string;
  border?: boolean;
  onLoad?: () => void;
  audio?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [muted, setMuted] = useState(true);
  // Only fetch a video when it's about to scroll into view, and pause it
  // once it leaves, so a long case study doesn't download every clip at once.
  const { ref: viewRef, inView } = useInView({ rootMargin: "400px 0px" });
  const inViewRef = useRef(false);
  inViewRef.current = inView;
  const [armed, setArmed] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (inView) setArmed(true);
    const v = ref.current;
    if (!v || !armed) return;
    if (inView) {
      if (playing) v.play().catch(() => {});
    } else if (!v.paused) {
      v.pause();
      setPlaying(true); // resume when it comes back
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, armed]);

  return (
    <div
      ref={viewRef}
      className={`relative w-full ${
        border ? "border-[1px] border-foreground/10" : ""
      } bg-foreground-light/10 animate-pulse overflow-hidden group`}
      style={ready ? undefined : { aspectRatio: "16 / 9" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <video
        ref={ref}
        src={armed ? src : undefined}
        autoPlay
        muted={muted}
        loop
        className={`w-full h-auto object-cover opacity-0 transition-opacity duration-500 ease-in-out ${className}`}
        preload={armed ? "auto" : "none"}
        playsInline
        data-inline-autoplay
        onLoadedData={(e) => {
          const v = e.currentTarget;
          v.classList.remove("opacity-0");
          v.parentElement?.classList.remove(
            "animate-pulse",
            "bg-foreground-light/10",
          );
          onLoad?.();
          if (v.duration && v.duration > 3 && !showControls) setShowControls(true);
        }}
        onLoadedMetadata={() => {
          setReady(true);
          const d = ref.current?.duration;
          if (d && d > 3) setShowControls(true);
        }}
        onCanPlay={(e) => {
          const v = e.currentTarget;
          if (v.duration && v.duration > 3 && !showControls) setShowControls(true);
        }}
        onPlay={() => setPlaying(true)}
        onPause={() => {
          // Pauses caused by scrolling away shouldn't flip the user-facing state.
          if (inViewRef.current) setPlaying(false);
        }}
      />
      {showControls && (
        <div
          className={`absolute top-3 right-3 flex gap-2 transition-opacity duration-200 ${
            hovered ? "opacity-100" : "opacity-0"
          }`}
        >
          <button
            onClick={() => {
              const v = ref.current;
              if (!v) return;
              if (v.paused) {
                v.play();
                setPlaying(true);
              } else {
                v.pause();
                setPlaying(false);
              }
            }}
            className="bg-black/50 hover:bg-black/90 text-white p-2 rounded-full transition-colors duration-200 backdrop-blur-sm"
            aria-label={playing ? "Pause video" : "Play video"}
          >
            {playing ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="4" width="4" height="16" />
                <rect x="14" y="4" width="4" height="16" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5,3 19,12 5,21" />
              </svg>
            )}
          </button>
          <button
            onClick={() => {
              const v = ref.current;
              if (!v) return;
              v.currentTime = 0;
              v.play();
              setPlaying(true);
            }}
            className="bg-black/50 hover:bg-black/90 text-white p-2 rounded-full transition-colors duration-200 backdrop-blur-sm"
            aria-label="Replay video"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12,5V1L7,6L12,11V7A6,6 0 0,1 18,13A6,6 0 0,1 12,19A6,6 0 0,1 6,13H4A8,8 0 0,0 12,21A8,8 0 0,0 20,13A8,8 0 0,0 12,5Z" />
            </svg>
          </button>
          {audio && (
            <button
              onClick={() => {
                const v = ref.current;
                if (!v) return;
                v.muted = !muted;
                setMuted(!muted);
              }}
              className="bg-black/50 hover:bg-black/90 text-white p-2 rounded-full transition-colors duration-200 backdrop-blur-sm"
              aria-label={muted ? "Unmute video" : "Mute video"}
            >
              {muted ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12,4L9.91,6.09L12,8.18M4.27,3L3,4.27L7.73,9H3V15H7L12,20V13.27L16.25,17.52C15.58,18.04 14.83,18.46 14,18.7V20.77C15.38,20.45 16.63,19.82 17.68,18.96L19.73,21L21,19.73L12,10.73M19,12C19,12.94 18.8,13.82 18.46,14.64L19.97,16.15C20.62,14.91 21,13.5 21,12C21,7.72 18,4.14 14,3.23V5.29C16.89,6.15 19,8.83 19,12M16.5,12C16.5,10.23 15.5,8.71 14,7.97V10.18L16.45,12.63C16.5,12.43 16.5,12.21 16.5,12Z" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M14,3.23V5.29C16.89,6.15 19,8.83 19,12C19,15.17 16.89,17.85 14,18.71V20.77C18.01,19.86 21,16.28 21,12C21,7.72 18.01,4.14 14,3.23M16.5,12C16.5,10.23 15.5,8.71 14,7.97V16.18C15.5,15.5 16.5,13.77 16.5,12M3,9V15H7L12,20V4L7,9H3Z" />
                </svg>
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function ProjectMediaBlock({
  src,
  alt,
  className = "",
  border = true,
  onLoad,
  audio = false,
}: {
  src: string;
  alt?: string;
  className?: string;
  border?: boolean;
  onLoad?: () => void;
  audio?: boolean;
}) {
  if (src.endsWith(".mov") || src.endsWith(".mp4")) {
    return (
      <VideoBlock
        src={src}
        className={className}
        border={border}
        onLoad={onLoad}
        audio={audio}
      />
    );
  }

  return (
    <div
      className={`relative w-full ${
        border ? "border-[1px] border-foreground/10" : ""
      } bg-foreground-light/10 animate-pulse overflow-hidden`}
    >
      <Image
        src={src}
        alt={alt || src}
        width={1920}
        height={1080}
        sizes="(min-width: 1200px) 60vw, 100vw"
        className={`w-full h-auto object-cover opacity-0 transition-opacity duration-300 ${className}`}
        loading="lazy"
        onLoad={(e) => {
          const img = e.currentTarget;
          img.classList.remove("opacity-0");
          img.parentElement?.classList.remove(
            "animate-pulse",
            "bg-foreground-light/10",
          );
          onLoad?.();
        }}
      />
    </div>
  );
}

/** Wraps media with the "not available" fallback the site uses for empty entries. */
export function MediaSlot({
  content,
  className = "",
  border = true,
  audio = false,
}: {
  content: string;
  className?: string;
  border?: boolean;
  audio?: boolean;
}) {
  if (!content?.trim()) {
    return (
      <div
        className={`relative w-full ${
          border ? "border-[1px] border-foreground/10" : ""
        } my-6 p-8 text-center text-foreground/50`}
      >
        Media content not available
      </div>
    );
  }
  return (
    <ProjectMediaBlock
      src={content}
      className={className}
      border={border}
      audio={audio}
    />
  );
}
