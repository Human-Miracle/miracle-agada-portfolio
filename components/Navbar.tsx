"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import * as motion from "motion/react-client";
import { ArrowUpRight, Plus } from "lucide-react";
import SparkleIcon from "./SparkleIcon";
import { useChatContext } from "./ChatProvider";

/**
 * Nav destinations. Speaking has no page of its own yet, so it points at the
 * Connect section that already carries that tile. Courses leaves the site for
 * KayKav Academy, where the courses are sold.
 */
const NAV_ITEMS: { label: string; href: string; external?: boolean }[] = [
  { label: "Work", href: "/" },
  { label: "Fun", href: "/fun" },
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
      className="group flex items-center gap-1.5 !opacity-100 font-sans text-[17px] !text-[#111315] hover:!text-primary transition-colors duration-200"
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

  const isActive = (href: string) => href === pathname;

  /** Same chat toggle the old "MiracLLM" control drove, restyled as the pill. */
  const chatButton = (extra = "") => (
    <button
      onClick={() => {
        setIsChatOpen(!isChatOpen);
        setMenuOpen(false);
      }}
      data-cursor="pointer"
      className={`inline-flex items-center justify-center px-5 h-[43px] font-sans text-[16px] font-medium uppercase tracking-[0.01em] text-background transition-colors duration-200 ${
        isChatOpen ? "bg-primary" : "bg-[#111315] hover:bg-primary"
      } ${extra}`}
      aria-label={isChatOpen ? "Close MiracLLM chat" : "Open MiracLLM chat"}
    >
      MiracLLM
    </button>
  );

  return (
    <>
      {/* `@container` scopes the breakpoints below to the content column
          rather than the viewport. With the chat panel docked, that column is
          384px narrower than the window, and viewport breakpoints kept the
          full nav on well past the point where it still fit. */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className={`@container flex justify-center px-6 md:px-12 py-3 z-50 bg-background border-b border-foreground/10 lg:h-16 items-center relative min-h-[32px] ${
          pathname === "/" ? "nav-dark" : ""
        }`}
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
                className="h-[30px] w-auto @min-[820px]:h-[34px]"
              />
            </Link>
          </div>

          <div className="hidden @min-[820px]:flex shrink-0 items-center gap-5 @min-[1000px]:gap-8">
            {NAV_ITEMS.map((item) => (
              <NavItem key={item.label} {...item} active={isActive(item.href)} />
            ))}
          </div>

          <div className="hidden @min-[820px]:flex flex-1 justify-end items-center">
            {chatButton()}
          </div>

          <div className="@min-[820px]:hidden flex flex-1 justify-end gap-4 items-center">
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
            {chatButton("mt-2 w-full")}
          </div>
        </div>
      </motion.div>

      {/* Phones keep the floating chat affordance the site already had. It
          lives outside the container above because `container-type` makes an
          element the containing block for its fixed descendants, which would
          pin this to the navbar instead of the viewport. */}
      <button
        onClick={() => setIsChatOpen(!isChatOpen)}
        className={`md:hidden fixed bottom-6 right-6 z-[60] flex items-center justify-center hover:text-primary active:scale-95 transition-all duration-200 rounded-full shadow-lg ${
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
    </>
  );
}
