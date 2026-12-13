"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import * as motion from "motion/react-client";
import { ArrowUpRight, Plus } from "lucide-react";
import SparkleIcon from "./SparkleIcon";
import GetInTouch, { LocalClock } from "./GetInTouch";
import { useChatContext } from "./ChatProvider";
import { CHAT_ENABLED } from "@/lib/features";

/**
 * Nav destinations. Speaking has no page of its own yet, so it points at the
 * Connect section that already carries that tile. Courses leaves the site for
 * KayKav Academy, where the courses are sold.
 */
const NAV_ITEMS: { label: string; href: string; external?: boolean }[] = [
  { label: "Work", href: "/" },
  { label: "Speaking", href: "/#connect" },
  { label: "About", href: "/about" },
  { label: "Courses", href: "https://learn.kaykav.academy/", external: true },
];

function MenuIcon({ isOpen, onClick }: { isOpen: boolean; onClick: () => void }) {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      onClick={onClick}
      className="cursor-pointer hover:opacity-50"
    >
      <path
        className={`transition-all duration-300 origin-center ${
          isOpen ? "rotate-45 translate-y-[2.9px]" : ""
        }`}
        d="M4 8H20"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        className={`transition-all duration-300 origin-center ${
          isOpen ? "-rotate-45 -translate-y-[2.9px]" : ""
        }`}
        d="M4 16H20"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

/**
 * A nav entry plus its trailing affordance: a plus on the section links, an
 * up-right arrow on the ones that leave the site.
 */
function NavItem({
  label,
  href,
  external,
  active,
  onClick,
}: {
  label: string;
  href: string;
  external?: boolean;
  active: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      prefetch={href.startsWith("/#") ? false : undefined}
      onClick={onClick}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      data-cursor="pointer"
      aria-current={active ? "page" : undefined}
      className="group flex items-center gap-1.5 !opacity-100 font-sans text-[17px] !text-foreground hover:!text-primary transition-colors duration-200"
    >
      {label}
      {external ? (
        <ArrowUpRight
          size={15}
          strokeWidth={1.6}
          className="shrink-0 text-foreground/40 transition-colors duration-200 group-hover:text-primary"
        />
      ) : (
        <Plus
          size={14}
          strokeWidth={1.6}
          className="shrink-0 text-foreground/40 transition-colors duration-200 group-hover:text-primary"
        />
      )}
    </Link>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { isChatOpen, setIsChatOpen } = useChatContext();
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (
        menuOpen &&
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && menuOpen) setMenuOpen(false);
    };
    if (menuOpen) {
      document.addEventListener("mousedown", onMouseDown);
      document.addEventListener("keydown", onKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  // Hide on scroll down, reveal on scroll up. Pages scroll inside an inner
  // div (see ChatProvider), so listen there rather than on window.
  const barRef = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let node = barRef.current?.parentElement ?? null;
    while (node && !/(auto|scroll)/.test(getComputedStyle(node).overflowY)) node = node.parentElement;
    const target: HTMLElement | Window = node ?? window;
    const pos = () => (target instanceof Window ? target.scrollY : target.scrollTop);
    let last = pos();
    const onScroll = () => {
      const y = pos();
      const dy = y - last;
      const h = barRef.current?.offsetHeight ?? 64;
      if (y <= h) setHidden(false);
      else if (dy > 6) setHidden(true);
      else if (dy < -6) setHidden(false);
      if (Math.abs(dy) > 6 || y <= h) last = y;
    };
    target.addEventListener("scroll", onScroll, { passive: true });
    return () => target.removeEventListener("scroll", onScroll);
  }, [pathname]);
  useEffect(() => setHidden(false), [pathname]);
  const navHidden = hidden && !menuOpen;
  // Sticky elements below (the case-study sidebar) sit under the bar while
  // it shows and slide up to the top when it hides.
  useEffect(() => {
    const h = barRef.current?.offsetHeight ?? 0;
    document.documentElement.style.setProperty("--nav-offset", navHidden ? "0px" : `${h}px`);
  }, [navHidden]);

  const isActive = (href: string) => href === pathname;

  return (
    <>
      {/* `@container` scopes the breakpoints below to the content column
          rather than the viewport. With the chat panel docked, that column is
          384px narrower than the window, and viewport breakpoints kept the
          full nav on well past the point where it still fit. */}
      <motion.div
        ref={barRef}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className={`@container sticky top-0 flex justify-center px-6 max-[359px]:px-4 md:px-12 py-3 z-50 bg-background border-b border-foreground/10 lg:h-16 items-center min-h-[32px] transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none ${navHidden ? "-translate-y-full" : "translate-y-0"}`}
      >
        <div className="max-w-[1800px] w-full flex items-center relative">
          {/* Equal-weight spacers either side keep the links centred without
              taking them out of flow, so a narrow column pushes rather than
              overlaps. */}
          <div className="flex flex-1 justify-start">
            <Link
              href="/"
              className="flex items-center cursor-pointer !opacity-100 shrink-0"
            >
              {/* Intrinsic size is the asset's own viewBox; the height
                  utilities drive the rendered size and `w-auto` keeps the
                  5.9:1 lockup ratio. */}
              <Image
                src="/logo.svg"
                alt="Miracle Agada — Product Designer + Engineer"
                width={1643}
                height={278}
                priority
                className="logo-mark h-[26px] w-auto @min-[300px]:h-[30px] @min-[820px]:h-[34px]"
              />
            </Link>
          </div>

          <div className="hidden @min-[820px]:flex shrink-0 items-center gap-5 @min-[1000px]:gap-8">
            {NAV_ITEMS.map((item) => (
              <NavItem key={item.label} {...item} active={isActive(item.href)} />
            ))}
          </div>

          {/* The site stays dark: a local clock and a "Get in touch" button sit
              where the light / dark switch was. */}
          <div className="hidden @min-[820px]:flex flex-1 justify-end items-center gap-6">
            <LocalClock className="hidden @min-[1100px]:inline-flex" />
            <GetInTouch />
          </div>

          <div className="@min-[820px]:hidden flex flex-1 justify-end gap-3 @min-[300px]:gap-4 items-center pl-3">
            <GetInTouch compact className="max-[374px]:hidden" />
            <div ref={buttonRef}>
              <MenuIcon isOpen={menuOpen} onClick={() => setMenuOpen(!menuOpen)} />
            </div>
          </div>
        </div>

        <div
          ref={menuRef}
          className={`
          @min-[820px]:hidden absolute left-0 right-0 z-60 top-full p-6 border-b border-foreground/10 bg-background
          transition-all duration-300 ease-in-out
          ${
            menuOpen
              ? "opacity-100 translate-y-0"
              : "opacity-0 -translate-y-2 pointer-events-none"
          }
        `}
        >
          <div className="flex flex-col gap-4 items-start">
            {NAV_ITEMS.map((item) => (
              <NavItem
                key={item.label}
                {...item}
                active={isActive(item.href)}
                onClick={() => setMenuOpen(false)}
              />
            ))}
            <div className="min-[375px]:hidden pt-1" onClick={() => setMenuOpen(false)}>
              <GetInTouch compact />
            </div>
          </div>
        </div>
      </motion.div>

      {/* The floating chat button opens MiracLLM on every screen size. It
          lives outside the container above because `container-type` makes an
          element the containing block for its fixed descendants, which would
          pin this to the navbar instead of the viewport. */}
      {CHAT_ENABLED && (
        <button
          onClick={() => setIsChatOpen(!isChatOpen)}
          className={`fixed bottom-6 right-6 z-[60] flex items-center justify-center hover:text-primary active:scale-95 transition-all duration-200 rounded-full shadow-lg ${
            isChatOpen
              ? "bg-primary/8 w-12 h-12 opacity-0 pointer-events-none"
              : "bg-primary w-12 h-12 opacity-100"
          }`}
          style={{
            bottom: "max(1.5rem, env(safe-area-inset-bottom, 1.5rem))",
            right: "max(1.5rem, env(safe-area-inset-right, 1.5rem))",
          }}
          aria-label={isChatOpen ? "Close MiracLLM chat" : "Open MiracLLM chat"}
        >
          <SparkleIcon size={20} fill="#FFFFFF" />
        </button>
      )}
    </>
  );
}
