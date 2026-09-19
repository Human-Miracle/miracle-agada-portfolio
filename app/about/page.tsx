"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import * as motion from "motion/react-client";
import { Mail } from "lucide-react";
import aboutGroups from "@/data/aboutGroups.json";

type Photo = {
  id: string;
  src: string;
  alt: string;
  description: string;
  width: number;
  height: number;
};
type Group = { label: string; photos: Photo[] };

const GROUPS = aboutGroups as Group[];

/** A cached <img> can finish before hydration, so onLoad alone never reveals it. */
function AboutPhoto({ photo }: { photo: Photo }) {
  const [ready, setReady] = useState(false);

  const attach = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete) setReady(true);
  }, []);

  return (
    <Image
      ref={attach}
      src={photo.src}
      alt={photo.alt}
      width={photo.width}
      height={photo.height}
      className={`w-full h-auto transition-opacity duration-500 ease-in-out block pointer-events-none select-none ${
        ready ? "opacity-100" : "opacity-0"
      }`}
      draggable={false}
      sizes="(max-width: 768px) 30vw, 22vw"
      onLoad={() => setReady(true)}
      onError={() => setReady(true)}
    />
  );
}

/** Inline mail link that copies instead of navigating, with a mobile toast. */
function CopyEmail({
  email,
  children,
}: {
  email: string;
  children: React.ReactNode;
}) {
  const [showToast, setShowToast] = useState(false);
  const [visible, setVisible] = useState(false);
  const hideRef = useRef<number | null>(null);
  const fadeRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (hideRef.current) window.clearTimeout(hideRef.current);
      if (fadeRef.current) window.clearTimeout(fadeRef.current);
    },
    [],
  );

  return (
    <span className="relative inline-flex md:static">
      <a
        href={`mailto:${email}`}
        data-cursor="email"
        onClick={(e) => {
          e.preventDefault();
          navigator.clipboard.writeText(email).catch(() => {});
          setShowToast(true);
          requestAnimationFrame(() => setVisible(true));
          if (hideRef.current) window.clearTimeout(hideRef.current);
          if (fadeRef.current) window.clearTimeout(fadeRef.current);
          fadeRef.current = window.setTimeout(() => setVisible(false), 1000);
          hideRef.current = window.setTimeout(() => setShowToast(false), 1200);
        }}
      >
        {children}
      </a>
      {showToast && (
        <div className="absolute -top-9 -left-1 md:hidden z-10" aria-live="polite">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              background: "var(--primary)",
              color: "#fff",
              borderRadius: 32,
              width: 154,
              height: 30,
              fontWeight: 500,
              fontSize: "0.875rem",
              padding: "0 10px",
              userSelect: "none",
              whiteSpace: "nowrap",
              boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
              transition:
                "width 0.2s ease-out, height 0.2s ease-out, border-radius 0.2s ease-out, gap 0.2s ease-out, box-shadow 0.2s ease-out, color 0.2s ease-out, transform 0.1s ease-out, padding 0.2s ease-out, opacity 0.2s ease-out",
              justifyContent: "flex-start",
              transform: visible ? "scale(1)" : "scale(0.75)",
              opacity: visible ? 1 : 0,
              pointerEvents: "none",
            }}
          >
            <span
              style={{
                display: "flex",
                alignItems: "center",
                marginRight: 8,
                width: 16,
                overflow: "hidden",
              }}
            >
              <Mail style={{ width: 16, height: 16 }} />
            </span>
            <span className="font-mono">EMAIL COPIED!</span>
          </div>
        </div>
      )}
    </span>
  );
}

export default function AboutPage() {
  return (
    <div className="flex flex-col p-6 w-full items-center gap-12 font-[family-name:var(--font-geist-sans)]">
      <main className="flex flex-col justify-between w-full max-w-[1800px] gap-12 min-h-[calc(100vh-120px)]">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="flex flex-col gap-8 py-8"
        >
          <h1 className="lg:w-1/2 lg:min-w-[640px]">
            I&apos;m a designer, builder, &amp; dancer—optimizing for fun.
          </h1>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2, ease: "easeOut", delay: 0.1 }}
            className="flex flex-col md:flex-row gap-12 lg:w-2/5 lg:min-w-[640px]"
          >
            <div className="flex flex-col gap-3 max-w-[720px]">
              <p>
                I think deeply about people, products, and the future of
                technology. Currently having the most fun in exploring novel AI
                interactions.
              </p>
              <p>
                Open to contract work starting August 2026. If you&apos;re working
                on something cool,{" "}
                <span>
                  <CopyEmail email="rachelc0715@gmail.com">
                    let&apos;s chat!
                  </CopyEmail>
                </span>{" "}
              </p>
              <div>
                <p>
                  Outside of design, engineering, and being a computer science
                  &amp; business student, I&apos;m:
                </p>
              </div>
              <ul className="list-disc list-inside pl-3 text-foreground-light">
                <li>building tech communities on campus</li>
                <li>café hopping</li>
                <li>flashing V4&apos;s</li>
                <li>dancing, dancing, &amp; dancing</li>
              </ul>
              <p>
                To befriend me or hire me, reach out on{" "}
                <span>
                  <a
                    href="https://www.linkedin.com/in/rachel-jiayi-chen/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    LinkedIn
                  </a>
                </span>
                ,{" "}
                <span>
                  <a href="https://x.com/racheljychen">X</a>
                </span>
                , or by{" "}
                <span>
                  <CopyEmail email="rachelc0715@gmail.com">email</CopyEmail>
                </span>
                —can&apos;t wait to meet you!
              </p>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2, ease: "easeOut", delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 lg:gap-16 w-full"
        >
          {GROUPS.map((group) => (
            <div
              key={group.label}
              className="flex flex-col gap-2 md:gap-3 min-w-0 pt-8"
            >
              <h4 className="font-mono text-[11px] sm:text-xs uppercase text-foreground/55">
                {group.label}
              </h4>
              <div className="flex flex-row gap-2 sm:gap-3 md:gap-4 items-start">
                {group.photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="flex-1 min-w-0 border-1 border-foreground/10 overflow-hidden select-none"
                    data-cursor={photo.id}
                  >
                    <AboutPhoto photo={photo} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </motion.div>
      </main>
    </div>
  );
}
