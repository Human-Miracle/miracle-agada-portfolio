"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import projectsData from "@/data/projects.json";
import dynamic from "next/dynamic";
import { CHAT_ENABLED } from "@/lib/features";

// Loaded only when the chat is switched on, so it (and its animation
// library) stays out of every page's JavaScript while it's hidden.
const ChatPanel = dynamic(() => import("./ChatPanel"), { ssr: false });
const SelectionAsk = dynamic(() => import("./SelectionAsk"), { ssr: false });

export type PageContext = {
  page: "home" | "about" | "fun" | "project";
  projectSlug?: string;
  projectTitle?: string;
};

type ChatContextValue = {
  isChatOpen: boolean;
  setIsChatOpen: (open: boolean) => void;
};

const ChatContext = createContext<ChatContextValue | undefined>(undefined);

export const useChatContext = () => {
  const ctx = useContext(ChatContext);
  if (!ctx)
    throw new Error("useChatContext must be used within a ChatProvider");
  return ctx;
};

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const pathname = usePathname();
  const [pageContext, setPageContext] = useState<PageContext>({ page: "home" });

  useEffect(() => {
    if (pathname === "/") setPageContext({ page: "home" });
    else if (pathname === "/about") setPageContext({ page: "about" });
    else if (pathname === "/fun") setPageContext({ page: "fun" });
    else if (pathname.startsWith("/projects/")) {
      const slug = pathname.split("/projects/")[1];
      if (slug) {
        const project = projectsData.projects.find((p) => p.slug === slug);
        setPageContext({
          page: "project",
          projectSlug: slug,
          projectTitle: project?.title || slug,
        });
      }
    } else setPageContext({ page: "home" });
  }, [pathname]);

  // Locks background scrolling while the mobile sheet is up. Desktop docks the
  // panel beside the content instead, so the lock must not apply there.
  useEffect(() => {
    const cls = "chat-open";
    const mq = window.matchMedia("(max-width: 767px)");
    const apply = () => {
      const on = isChatOpen && mq.matches;
      document.body.classList.toggle(cls, on);
      document.documentElement.classList.toggle(cls, on);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => {
      mq.removeEventListener("change", apply);
      document.body.classList.remove(cls);
      document.documentElement.classList.remove(cls);
    };
  }, [isChatOpen]);

  return (
    <ChatContext.Provider value={{ isChatOpen, setIsChatOpen }}>
      <div className="flex h-[100dvh] overflow-hidden">
        <div
          className={`flex-1 transition-all duration-200 ease-in-out ${
            isChatOpen ? "overflow-hidden md:overflow-y-auto" : "overflow-y-auto"
          }`}
        >
          {children}
        </div>
        {CHAT_ENABLED && (
          <>
            <ChatPanel
              isOpen={isChatOpen}
              onClose={() => setIsChatOpen(false)}
              pageContext={pageContext}
            />
            <SelectionAsk />
          </>
        )}
      </div>
    </ChatContext.Provider>
  );
}
