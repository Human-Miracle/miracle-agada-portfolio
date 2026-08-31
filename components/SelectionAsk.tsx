"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import SparkleIcon from "./SparkleIcon";
import { useChatContext } from "./ChatProvider";

/** Floating "Ask MiracLLM" chip that follows a text selection. */
export default function SelectionAsk() {
  const [visible, setVisible] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const selectedRef = useRef<string | null>(null);
  const { setIsChatOpen } = useChatContext();

  useEffect(() => {
    const onSelectionChange = () => {
      const sel = window.getSelection();
      const text = sel?.toString().trim();
      if (!sel || !text || text.length < 3) {
        setVisible(false);
        selectedRef.current = null;
        return;
      }
      // Selections inside the chat panel shouldn't re-open the chat.
      const anchor = sel.anchorNode as HTMLElement | null;
      const el =
        anchor?.nodeType === 1
          ? (anchor as HTMLElement)
          : anchor?.parentElement || null;
      if (el?.closest(".chat-input-container, .chat-messages-container")) {
        setVisible(false);
        return;
      }
      try {
        const rect = sel.getRangeAt(0).getBoundingClientRect();
        if (!rect.width && !rect.height) return;
        selectedRef.current = text;
        setPos({ x: rect.left + rect.width / 2 - 60, y: rect.top - 44 });
        setVisible(true);
      } catch {
        setVisible(false);
      }
    };

    document.addEventListener("selectionchange", onSelectionChange);
    return () =>
      document.removeEventListener("selectionchange", onSelectionChange);
  }, []);

  const ask = () => {
    const text = selectedRef.current;
    if (!text) return;
    window.getSelection()?.removeAllRanges();
    setVisible(false);
    selectedRef.current = null;
    setIsChatOpen(true);
    setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("askMiracLLM", { detail: { selectedText: text } }),
      );
    }, 100);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 4 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          className="fixed z-[100] pointer-events-auto"
          style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
        >
          <button
            onClick={ask}
            className="bg-primary text-white pl-2 pr-2.5 py-1.5 rounded-full text-sm border border-foreground/10 hover:opacity-70 active:scale-95 transition-all duration-200 flex items-center gap-1.5 whitespace-nowrap"
          >
            <SparkleIcon size={16} fill="#FFFFFF" />
            <span>Ask MiracLLM</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
