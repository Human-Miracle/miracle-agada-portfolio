"use client";

import { useCallback, useRef, useState } from "react";

/**
 * Reveal state for an autoplaying <video>.
 *
 * Prerendered video elements start loading while the HTML parses, so
 * loadeddata/canplay routinely fire before React hydrates and the JSX handlers
 * never run. Re-reading readyState when the ref attaches catches that case;
 * without it a cached video stays at opacity 0 forever.
 */
/** HAVE_CURRENT_DATA: a frame is decoded, so there is something to show. */
export const videoHasFrame = (video: HTMLVideoElement | null) =>
  !!video && (video.readyState >= 2 || !!video.error);

export function useVideoReady() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [ready, setReady] = useState(false);

  const markReady = useCallback(() => setReady(true), []);

  const setVideo = useCallback((video: HTMLVideoElement | null) => {
    videoRef.current = video;
    if (videoHasFrame(video)) setReady(true);
  }, []);

  return { videoRef, setVideo, ready, markReady };
}
