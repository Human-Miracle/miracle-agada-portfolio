"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

/**
 * A case-study image that runs past the text column into the right gutter,
 * and opens at full resolution when clicked (scroll to pan, Esc to close).
 * For boards and diagrams whose detail is too small to read inline.
 */
export default function WideImage({
  src,
  caption,
  width = 3594,
  height = 1724,
}: {
  src: string;
  caption?: string;
  width?: number;
  height?: number;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <figure className="media-wide">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="block w-full cursor-zoom-in"
        aria-label="Open image at full size"
      >
        <Image
          src={src}
          alt={caption || ""}
          width={width}
          height={height}
          sizes="(min-width: 768px) 1180px, 100vw"
          quality={90}
          className="w-full h-auto"
        />
      </button>
      {caption && (
        <figcaption>
          <p className="mt-2 text-sm">
            {caption} <span className="whitespace-nowrap">Click to see it full size.</span>
          </p>
        </figcaption>
      )}
      {open &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={caption || "Full-size image"}
            className="fixed inset-0 z-[1000] bg-black/90 overflow-auto cursor-zoom-out"
            onClick={() => setOpen(false)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={caption || ""} className="block max-w-none m-auto" loading="lazy" decoding="async" />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="fixed top-4 right-4 rounded-full bg-white/90 text-black px-4 py-2 text-sm"
            >
              Close
            </button>
          </div>,
          document.body,
        )}
    </figure>
  );
}
