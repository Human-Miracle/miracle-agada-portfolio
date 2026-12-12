"use client";

import { useEffect, useState } from "react";
import { Eye, ArrowUpRight, Mail, Camera, Search, Loader } from "lucide-react";

const ABOUT_LABELS: Record<string, string> = {
  about1: "THIS IS ME!",
  about2: "PERFOMATIVE ZINE SEARCHING",
  about3: "SHARING DESIGNS",
  about4: "HACKING!",
  about5: "BUILDING DESIGN COMMUNITIES",
  about6: "HORSING AROUND",
  about7: "DANCING <3",
  about8: "TEACHING DANCE",
  about9: "DANCE BATTLING",
  about10: "ADVENTURING",
  about11: "MATCHA MAXXING",
  about12: "HIKING :)",
};

const widthCache = new Map<string, number>();
let measureEl: HTMLSpanElement | null = null;

/** Measures a label in the cursor's own font so the pill can size to it. */
function measureLabel(text: string): number {
  const cached = widthCache.get(text);
  if (cached !== undefined) return cached;

  if (typeof document === "undefined") {
    const approx = Math.ceil(text.length * 7.35);
    widthCache.set(text, approx);
    return approx;
  }

  if (!measureEl) {
    const el = document.createElement("span");
    el.setAttribute("aria-hidden", "true");
    el.className = "font-mono";
    el.style.cssText =
      "position:absolute;left:-10000px;top:0;visibility:hidden;white-space:nowrap;font-weight:500;font-size:0.875rem;pointer-events:none;letter-spacing:normal;";
    document.body.appendChild(el);
    measureEl = el;
  }

  measureEl.textContent = text;
  const w = Math.ceil(measureEl.getBoundingClientRect().width);
  widthCache.set(text, w);
  return w;
}

export default function CustomCursor() {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [isPointer, setIsPointer] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [hasMoved, setHasMoved] = useState(false);

  const [isCaseStudy, setIsCaseStudy] = useState(false);
  const [isVideo, setIsVideo] = useState(false);
  const [isDevpost, setIsDevpost] = useState(false);
  const [isBlog, setIsBlog] = useState(false);
  const [isGithub, setIsGithub] = useState(false);
  const [isEmail, setIsEmail] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [isSite, setIsSite] = useState(false);
  const [isOverview, setIsOverview] = useState(false);
  const [isTwitter, setIsTwitter] = useState(false);
  const [aboutKey, setAboutKey] = useState<string | null>(null);
  const [isComingSoon, setIsComingSoon] = useState(false);
  const [hasCursorText, setHasCursorText] = useState(false);
  const [cursorText, setCursorText] = useState("");

  const expanded =
    isCaseStudy ||
    isVideo ||
    isDevpost ||
    isBlog ||
    isTwitter ||
    isGithub ||
    isEmail ||
    isSite ||
    isOverview ||
    hasCursorText ||
    !!aboutKey ||
    isComingSoon;

  // Font swap changes text metrics, so drop the memoised label widths.
  useEffect(() => {
    if (typeof document === "undefined" || !document.fonts?.ready) return;
    const clear = () => widthCache.clear();
    document.fonts.ready.then(clear).catch(clear);
  }, []);

  useEffect(() => {
    const onResize = () => {
      setIsMobile(window.matchMedia("(max-width: 768px)").matches);
    };
    onResize();
    window.addEventListener("resize", onResize);

    const onMove = (e: MouseEvent) => {
      requestAnimationFrame(() => {
        setPos({ x: e.clientX, y: e.clientY });
        if (!hasMoved) {
          setHasMoved(true);
          setIsVisible(true);
        }
      });
    };

    const onHover = (e: MouseEvent) => {
      requestAnimationFrame(() => {
        const t = e.target as HTMLElement;
        if (!t?.closest) return;

        const pointerEl = t.closest('[data-cursor="pointer"]');
        const comingSoon = t.closest('[data-cursor="coming-soon"]') !== null;
        const interactive =
          (t.closest('a, button, [role="button"], [type="button"]') !== null ||
            pointerEl !== null) &&
          !comingSoon;

        const caseStudy = t.closest('[data-cursor="case-study"]') !== null;
        const video = t.closest('[data-cursor="video"]') !== null;
        const devpost = t.closest('[data-cursor="devpost"]') !== null;
        const blog = t.closest('[data-cursor="blog"]') !== null;
        const github = t.closest('[data-cursor="github"]') !== null;
        const email = t.closest('[data-cursor="email"]') !== null;
        const site = t.closest('[data-cursor="site"]') !== null;
        const overview = t.closest('[data-cursor="overview"]') !== null;
        const twitter = t.closest('[data-cursor="twitter"]') !== null;

        const aboutEl = t.closest('[data-cursor^="about"]');
        const rawAbout = aboutEl?.getAttribute("data-cursor") ?? null;
        const about = rawAbout && /^about\d+$/.test(rawAbout) ? rawAbout : null;

        const textEl = t.closest("[data-cursor-text]");

        setIsPointer(interactive && aboutEl === null);
        setIsCaseStudy(caseStudy);
        setIsVideo(video);
        setIsDevpost(devpost);
        setIsBlog(blog);
        setIsGithub(github);
        setIsEmail(email);
        setIsSite(site);
        setIsOverview(overview);
        setIsTwitter(twitter);
        setAboutKey(about);
        setIsComingSoon(comingSoon);
        setHasCursorText(!!textEl);
        setCursorText(textEl?.getAttribute("data-cursor-text") || "");
        if (!email) setEmailCopied(false);
      });
    };

    const onDown = () => setIsClicking(true);
    const onUp = () => setIsClicking(false);
    const onLeave = () => setIsVisible(false);
    const onEnter = () => setIsVisible(true);

    const onClick = async (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (t?.closest?.('[data-cursor="email"]')) {
        e.preventDefault();
        try {
          await navigator.clipboard.writeText("agadao.miracle@gmail.com");
          setEmailCopied(true);
          setTimeout(() => setEmailCopied(false), 3000);
        } catch (err) {
          console.error("Failed to copy email:", err);
        }
      }
    };

    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseover", onHover);
    document.addEventListener("mouseout", onHover);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("mouseup", onUp);
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);
    document.addEventListener("click", onClick);

    return () => {
      window.removeEventListener("resize", onResize);
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onHover);
      document.removeEventListener("mouseout", onHover);
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("mouseup", onUp);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
      document.removeEventListener("click", onClick);
    };
  }, [hasMoved]);

  if (isMobile) return null;

  const label = isCaseStudy
    ? "VIEW CASE STUDY"
    : isVideo
      ? "VIEW VIDEO"
      : isDevpost
        ? "VIEW ON DEVPOST"
        : isBlog
          ? "VIEW BLOG"
          : isGithub
            ? "VIEW ON GITHUB"
            : isTwitter
              ? "VIEW POST"
              : isSite
                ? "VIEW WEBSITE"
                : isOverview
                  ? "VIEW OVERVIEW"
                  : aboutKey
                    ? (ABOUT_LABELS[aboutKey] ?? "PEEK CLOSER")
                    : isComingSoon
                      ? "COMING SOON"
                      : isEmail
                        ? emailCopied
                          ? "EMAIL COPIED!"
                          : "COPY EMAIL"
                        : hasCursorText
                          ? cursorText
                          : "";

  const measured = aboutKey ? measureLabel(label) : 0;
  const aboutWidth = aboutKey ? Math.max(120, 40 + measured + 6) : 0;
  const textWidth = Math.max(120, 24 + label.length * 8 + 20);

  const width =
    isCaseStudy || isDevpost
      ? 174
      : isVideo
        ? 134
        : isBlog
          ? 124
          : isGithub
            ? 168
            : emailCopied
              ? 154
              : isEmail
                ? 130
                : isSite
                  ? 148
                  : isOverview
                    ? 156
                    : isTwitter
                      ? 126
                      : aboutKey
                        ? aboutWidth
                        : isComingSoon
                          ? 138
                          : hasCursorText
                            ? textWidth
                            : 16;

  const iconStyle = { width: 16, height: 16 };
  const icon =
    isCaseStudy || isOverview ? (
      <Eye style={iconStyle} />
    ) : isVideo || isDevpost || isBlog || isGithub || isSite || isTwitter ? (
      <ArrowUpRight style={iconStyle} />
    ) : isEmail ? (
      <Mail style={iconStyle} />
    ) : aboutKey ? (
      <Camera style={iconStyle} />
    ) : hasCursorText ? (
      <Search style={iconStyle} />
    ) : isComingSoon ? (
      <Loader style={iconStyle} />
    ) : (
      <></>
    );

  return (
    <div
      className="fixed pointer-events-none z-[9999] flex items-center"
      style={{
        left: `${pos.x}px`,
        top: `${pos.y}px`,
        transform: expanded
          ? `translate(-${expanded ? 12 : 8}px, -50%)`
          : "translateY(-50%)",
        opacity: isVisible && hasMoved ? 1 : 0,
        transition: "opacity 0.3s ease-out, transform 0.1s ease-out",
        visibility: hasMoved ? "visible" : "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          background: "var(--primary)",
          color: "#fff",
          borderRadius: expanded ? 32 : 999,
          width,
          height: expanded ? 30 : 16,
          fontWeight: 500,
          fontSize: "0.875rem",
          padding: expanded ? "0 10px" : 0,
          userSelect: "none",
          pointerEvents: "none",
          whiteSpace: "nowrap",
          boxShadow: expanded ? "0 2px 8px rgba(0,0,0,0.08)" : "none",
          transition:
            "width 0.2s ease-out, height 0.2s ease-out, border-radius 0.2s ease-out, gap 0.2s ease-out, box-shadow 0.2s ease-out, color 0.2s ease-out, transform 0.1s ease-out, padding 0.2s ease-out, opacity 0.2s ease-out",
          justifyContent: "flex-start",
          transform:
            isClicking && !aboutKey
              ? "scale(0.75)"
              : isPointer && !expanded
                ? "scale(1.5)"
                : "scale(1)",
          opacity: isComingSoon ? 0.5 : isPointer && !expanded ? 0.35 : 1,
        }}
      >
        <span
          style={{
            opacity: expanded ? 1 : 0,
            transition: "opacity 0.2s ease-out, margin 0.2s ease-out",
            display: "flex",
            alignItems: "center",
            marginRight: expanded ? 8 : 0,
            width: 16,
            overflow: "hidden",
          }}
        >
          {icon}
        </span>
        <span
          style={{
            opacity: expanded ? 1 : 0,
            transition: "opacity 0.2s ease-out, width 0.2s ease-out",
            width: expanded ? "auto" : 0,
            overflow: "hidden",
            whiteSpace: "nowrap",
          }}
          className="font-mono"
        >
          {label}
        </span>
      </div>
    </div>
  );
}
