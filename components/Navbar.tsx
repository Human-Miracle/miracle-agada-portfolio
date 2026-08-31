"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import * as motion from "motion/react-client";
import NavLink from "./NavLink";
import SparkleIcon from "./SparkleIcon";
import { useChatContext } from "./ChatProvider";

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

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { isChatOpen, setIsChatOpen } = useChatContext();
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);
  const isProject = pathname.includes("/projects");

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

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="flex justify-center px-6 py-5 z-50 bg-background gap-6 border-b border-foreground/10 lg:h-16 align-center items-center relative min-h-[32px]"
    >
      <div className="max-w-[1800px] w-full flex items-center gap-6 relative">
        <div className="flex items-center w-full ">
          <Link
            href="/"
            className="flex flex-col sm:flex-row sm:inline-flex sm:gap-4 gap-0 cursor-pointer !opacity-100"
          >
            <h4 className=" !opacity-100 !text-foreground !font-medium">
              Miracle Agada
            </h4>
            <h4 className="flex items-center gap-0">
              Product Designer + Engineer
            </h4>
          </Link>
        </div>

        <div className="md:flex hidden gap-8 w-full justify-end items-center">
          <div className="flex gap-8 items-center">
            <NavLink href="/" active={pathname === "/"}>
              Work
            </NavLink>
            <NavLink href="/fun" active={pathname === "/fun"}>
              Fun
            </NavLink>
            <NavLink href="/about" active={pathname === "/about"}>
              About
            </NavLink>
            <NavLink href="/Miracle_Agada_Resume.pdf">Resume</NavLink>
          </div>
          <div
            className={`flex gap-2 ${
              isProject ? "w-auto" : "lg:w-full"
            } justify-end items-center`}
          >
            <button
              onClick={() => setIsChatOpen(!isChatOpen)}
              className={`group flex align-center items-center  hover:opacity-100 hover:text-primary transition-all duration-200 rounded-full p-2 h-8 ${
                isChatOpen ? " bg-primary/8  w-8" : "mr-[-8px] w-auto opacity-50"
              }`}
              aria-label={isChatOpen ? "Close AI chat" : "Open AI chat"}
            >
              <SparkleIcon
                size={16}
                fill={isChatOpen ? "var(--primary)" : "currentColor"}
                className="group-hover:fill-primary transition-colors duration-200"
              />
              <div
                className={`text-[15px] overflow-hidden transition-all whitespace-nowrap text-current font-mono uppercase font-regular ${
                  isChatOpen
                    ? "pl-0 max-w-0 opacity-0"
                    : "pl-2.5 max-w-[100px] opacity-100"
                }`}
              >
                MiracLLM
              </div>
            </button>
          </div>
        </div>

        <div className="md:hidden flex gap-4 items-center">
          <div ref={buttonRef}>
            <MenuIcon isOpen={menuOpen} onClick={() => setMenuOpen(!menuOpen)} />
          </div>
        </div>
      </div>

      <div
        ref={menuRef}
        className={`
        md:hidden absolute left-0 right-0 z-60 top-full p-6 border-b border-foreground/10 bg-background
        transition-all duration-300 ease-in-out
        ${
          menuOpen
            ? "opacity-100 translate-y-0"
            : "opacity-0 -translate-y-2 pointer-events-none"
        }
      `}
      >
        <div className="flex flex-col gap-4">
          <NavLink href="/" active={pathname === "/"} onClick={() => setMenuOpen(false)}>
            Work
          </NavLink>
          <NavLink
            href="/fun"
            active={pathname === "/fun"}
            onClick={() => setMenuOpen(false)}
          >
            Fun
          </NavLink>
          <NavLink
            href="/about"
            active={pathname === "/about"}
            onClick={() => setMenuOpen(false)}
          >
            About
          </NavLink>
          <NavLink
            href="/Miracle_Agada_Resume.pdf"
            onClick={() => setMenuOpen(false)}
          >
            Resume
          </NavLink>
        </div>
      </div>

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
        aria-label={isChatOpen ? "Close AI chat" : "Open AI chat"}
      >
        <SparkleIcon size={20} fill="#FFFFFF" />
      </button>
    </motion.div>
  );
}
