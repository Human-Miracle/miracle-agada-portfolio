"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Info, RotateCcw, X, ArrowUp } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { PageContext } from "./ChatProvider";
import { GREETINGS, getSuggestions } from "@/lib/chatSuggestions";

type Message = {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  context?: string;
};

const STORAGE_KEY = "miracllm-chat";

/** MUI's SubdirectoryArrowRight, inlined to avoid pulling in the icon set. */
function SubdirectoryArrowRight({ className }: { className?: string }) {
  return (
    <svg className={className} focusable="false" aria-hidden="true" viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor">
      <path d="m19 15-6 6-1.42-1.42L15.17 16H4V4h2v10h9.17l-3.59-3.58L13 9z" />
    </svg>
  );
}

function QuoteMark() {
  return (
    <svg width="15" height="12" viewBox="0 0 5 3" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M0.695992 1.54784H1.15199C1.48799 1.61984 1.69199 1.84784 1.69199 2.24384C1.69199 2.69984 1.34399 2.99984 0.899992 2.99984C0.299992 2.99984 -7.7635e-06 2.51984 -7.7635e-06 1.89584C-7.7635e-06 0.911835 0.551992 0.0958357 1.94399 -0.000164509V0.479836C1.06799 0.611835 0.695992 0.971836 0.695992 1.54784ZM3.05999 1.54784H3.51599C3.85199 1.61984 4.05599 1.84784 4.05599 2.24384C4.05599 2.69984 3.70799 2.99984 3.26399 2.99984C2.66399 2.99984 2.36399 2.51984 2.36399 1.89584C2.36399 0.911835 2.91599 0.0958357 4.30799 -0.000164509V0.479836C3.43199 0.611835 3.05999 0.971836 3.05999 1.54784Z"
        fill="currentColor"
      />
    </svg>
  );
}

function QuotedContext({ quote }: { quote: string }) {
  return (
    <div className="w-full text-foreground/80 bg-foreground/5 px-3 py-2 flex items-start gap-2 group">
      <div className="flex-shrink-0 pt-1 text-foreground/80">
        <QuoteMark />
      </div>
      <p className="flex-1 text-sm text-foreground/80 leading-relaxed line-clamp-2">
        {quote}
      </p>
    </div>
  );
}

function MessageBubble({
  message,
  index,
  isNew,
}: {
  message: Message;
  index: number;
  isNew: boolean;
}) {
  const body = (
    <>
      {message.role === "user" && message.context && (
        <div className="w-full">
          <QuotedContext quote={message.context} />
        </div>
      )}
      <div
        className={`max-w-[320px] ${
          message.role === "user"
            ? "bg-background text-foreground px-4 py-3 border border-foreground/10"
            : "text-foreground"
        }`}
      >
        {message.role === "assistant" ? (
          <motion.div
            className="text-sm py-4 !text-current prose prose-sm max-w-none prose-p:my-2 prose-p:leading-relaxed prose-strong:text-current prose-em:text-current prose-code:text-current prose-code:bg-foreground/10 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:text-xs prose-ul:my-2 prose-li:my-1"
            initial={isNew ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
          </motion.div>
        ) : (
          <p className="text-sm whitespace-pre-wrap !text-current">
            {message.content}
          </p>
        )}
      </div>
    </>
  );

  return (
    <motion.div
      initial={isNew ? { opacity: 0, y: 10 } : { opacity: 0 }}
      animate={isNew ? { opacity: 1, y: 0 } : { opacity: 1 }}
      transition={isNew ? { duration: 0.3 } : { duration: 0.2, delay: 0.25 }}
      className={`flex flex-col ${
        message.role === "user" ? "items-end" : "items-start"
      }`}
    >
      {body}
    </motion.div>
  );
}

export default function ChatPanel({
  isOpen,
  onClose,
  pageContext,
}: {
  isOpen: boolean;
  onClose: () => void;
  pageContext: PageContext;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const [selectedContext, setSelectedContext] = useState<string | null>(null);
  const [newestIndex, setNewestIndex] = useState(-1);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Both are randomised, so they're picked after mount — choosing during
  // render would desync the server and client HTML.
  const [greeting, setGreeting] = useState(GREETINGS[1]);
  useEffect(() => {
    setGreeting(GREETINGS[Math.floor(Math.random() * GREETINGS.length)]);
  }, []);

  const [suggestions, setSuggestions] = useState<string[]>(() =>
    getSuggestions(pageContext).slice(0, 3),
  );
  useEffect(() => {
    setSuggestions(
      [...getSuggestions(pageContext)].sort(() => 0.5 - Math.random()).slice(0, 3),
    );
  }, [pageContext]);

  // Restore any conversation from earlier in the tab session.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) setMessages(JSON.parse(saved));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      if (messages.length) {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
      }
    } catch {}
  }, [messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 100);
  }, [isOpen]);

  // The selection popup asks this panel to open with the highlighted text.
  useEffect(() => {
    const onAsk = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.selectedText) setSelectedContext(detail.selectedText);
      setTimeout(() => inputRef.current?.focus(), 150);
    };
    window.addEventListener("askMiracLLM", onAsk);
    return () => window.removeEventListener("askMiracLLM", onAsk);
  }, []);

  const send = async (text: string, context?: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setError(null);
    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    const userMessage: Message = {
      role: "user",
      content: trimmed,
      timestamp: Date.now(),
      context: context || undefined,
    };

    setMessages((prev) => {
      setNewestIndex(prev.length);
      return [...prev, userMessage];
    });
    setInput("");
    setSelectedContext(null);
    setLoading(true);
    setTimeout(() => inputRef.current?.focus(), 0);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history,
          context,
          pageContext,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Request failed");
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.response, timestamp: Date.now() },
      ]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setMessages([]);
    setInput("");
    setLoading(false);
    setError(null);
    setNewestIndex(-1);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {}
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(input, selectedContext || undefined);
    }
  };

  const renderHeader = (mobile: boolean) => (
    <div
      className={
        mobile
          ? "p-4 flex items-center justify-between relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1px] after:bg-foreground/10 overflow-visible touch-none flex-shrink-0 chat-sidebar-header z-10"
          : "p-4 flex justify-between relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1px] after:bg-foreground/10"
      }
    >
      <div
        className={
          mobile
            ? "flex p-1 gap-2 items-center relative"
            : "flex p-1 gap-2 items-center relative h-[32px]"
        }
      >
        <h4 className="text-lg font-medium !text-foreground !text-[15px]">
          MiracLLM
        </h4>
        <div className="relative">
          <button
            onClick={() => setShowInfo(!showInfo)}
            onMouseEnter={() => setShowInfo(true)}
            onMouseLeave={() => setShowInfo(false)}
          >
            <Info
              size={16}
              className="cursor-pointer mt-1.5 opacity-50 hover:opacity-100 transition-all duration-200"
            />
          </button>
          <AnimatePresence>
            {showInfo && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                className="absolute bg-background border border-foreground/10 z-[70] top-[calc(env(safe-area-inset-top)+3.5rem)] left-4 right-4 md:top-9 md:left-0 md:right-0 md:mx-4 p-3 max-w-[calc(100vw-2rem)] md:min-w-[320px]"
              >
                <p className="!text-sm text-foreground/70 leading-relaxed">
                  MiracLLM is a AI chatbot. May contain hallucinations. Responses
                  are logged for research and development purposes.
                </p>
                <div className="absolute -top-1 left-[88px] md:left-[88px] w-2 h-2 bg-background border-l border-t border-foreground/10 rotate-45" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={reset}
          className="flex items-center justify-center gap-2 w-7 h-7 hover:bg-foreground/10 rounded-full hover:opacity-50 transition-all duration-200"
          aria-label="Reset chat"
        >
          <RotateCcw size={15} />
        </button>
        <button
          onClick={onClose}
          className="flex items-center justify-center gap-2 w-7 h-7 hover:bg-foreground/10 rounded-full hover:opacity-50 transition-all duration-200"
          aria-label="Close chat"
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );

  const empty = messages.length === 0 && !loading;

  const renderBody = (mobile: boolean) => (
    <div
      ref={mobile ? undefined : scrollRef}
      className={
        mobile
          ? "flex flex-col overflow-x-hidden p-4 gap-4 flex-1 min-h-0 chat-messages-container overflow-y-auto"
          : "flex flex-col overflow-y-auto p-4 gap-4 h-full"
      }
    >
      {empty ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className={
            mobile
              ? "flex flex-col justify-end flex-1 space-y-4 mt-auto"
              : "flex flex-col justify-end flex-1 min-h-[400px] space-y-4 "
          }
        >
          <h3
            className={
              mobile
                ? "!text-[24px] font-medium !text-foreground"
                : "text-lg font-medium !text-foreground"
            }
          >
            {greeting}
          </h3>
          <div className="w-full space-y-2">
            <div className={mobile ? "grid gap-2" : "grid gap-0.5"}>
              {suggestions.map((s, i) => (
                <motion.button
                  key={s}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: 0.05 * i }}
                  onClick={() => send(s)}
                  className="text-left p-2 -mx-2 hover:bg-primary/5 transition-colors text-sm text-foreground/80  flex items-start gap-1 group hover:text-primary rounded-md"
                >
                  <SubdirectoryArrowRight className="text-foreground/80 flex-shrink-0 group-hover:text-primary mt-[0.25px]" />
                  {s}
                </motion.button>
              ))}
            </div>
          </div>
        </motion.div>
      ) : (
        <div className="flex flex-col gap-4">
          {messages.map((m, i) => (
            <MessageBubble
              key={i}
              message={m}
              index={i}
              isNew={i >= newestIndex}
            />
          ))}
          {loading && (
            <div className="flex flex-col items-start">
              <div className="max-w-[320px] text-foreground">
                <div className="text-sm py-4 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-foreground/40 animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-foreground/40 animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-foreground/40 animate-bounce" />
                </div>
              </div>
            </div>
          )}
          {error && (
            <p className="text-sm text-primary/80 !text-primary">{error}</p>
          )}
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );

  const composer = (
    <div className="p-4 pt-0 chat-input-container">
      <div className="flex flex-col p-2 gap-2 border border-foreground/10 bg-background">
        {selectedContext && (
          <QuotedContext quote={selectedContext} />
        )}
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Ask about Miracle..."
            rows={1}
            disabled={loading}
            className="flex-1 px-2 py-1 text-foreground placeholder-foreground/50 focus:outline-none disabled:opacity-50 auto-grow-textarea"
            style={{ fontSize: "16px", lineHeight: 1.5 }}
          />
          <button
            onClick={() => send(input, selectedContext || undefined)}
            disabled={!input.trim() || loading}
            className="w-8 h-8 flex items-center justify-center bg-primary/10 rounded-full text-primary hover:bg-primary/5 disabled:opacity-50 disabled:bg-foreground/0 disabled:text-foreground/50 disabled:cursor-not-allowed transition-colors flex-shrink-0"
            aria-label="Send message"
          >
            <ArrowUp size={16} />
          </button>
        </div>
      </div>
    </div>
  );

  // Closed renders nothing at all, so the shell keeps a single child and the
  // main column stays exactly viewport-wide.
  if (!isOpen) return null;

  return (
    <div>
      {/* Mobile: full-screen sheet */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 z-[55] md:hidden h-full bg-background"
      />
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        transition={{ type: "tween", duration: 0.25, ease: "easeOut" }}
        className="md:hidden fixed inset-x-0 bottom-0 z-[60] bg-foreground-light/5 border-t border-foreground/10 flex flex-col overflow-hidden"
        style={{
          height: "100vh",
          maxHeight: "100vh",
          overscrollBehavior: "contain",
        }}
      >
        <div className="h-full flex flex-col relative overflow-visible">
          {renderHeader(true)}
          {renderBody(true)}
          {composer}
        </div>
      </motion.div>

      {/* Desktop: docked sidebar */}
      <div
        className="hidden md:flex h-screen bg-foreground-light/5 border-l border-foreground/10 flex-col overflow-hidden relative z-auto"
        style={{ minWidth: 0, width: 384 }}
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="h-full flex flex-col"
        >
          {renderHeader(false)}
          {renderBody(false)}
          {composer}
        </motion.div>
      </div>
    </div>
  );
}
