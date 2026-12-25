"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight } from "lucide-react";

type AssistBar = typeof import("./ai-chat").AiSearchBar;

function loadAssist() {
  return import("./ai-chat");
}

function useNearBottom(threshold = 100) {
  const [nearBottom, setNearBottom] = useState(false);

  useEffect(() => {
    function check() {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      const viewHeight = window.innerHeight;
      setNearBottom(scrollY + viewHeight >= docHeight - threshold);
    }

    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [threshold]);

  return nearBottom;
}

// Keep the same native input while the visitor types, even on a slow
// connection. Only swap to the full widget after an explicit submit/open.
function CollapsedPill({ onOpen }: { onOpen: (bar: AssistBar, text: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [opening, setOpening] = useState(false);
  const [failed, setFailed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const nearBottom = useNearBottom(150);

  useEffect(() => {
    setMounted(true);
    function focusShortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key === "i") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    document.addEventListener("keydown", focusShortcut);
    return () => document.removeEventListener("keydown", focusShortcut);
  }, []);

  async function open() {
    if (opening) return;
    const text = inputRef.current?.value ?? "";
    setOpening(true);
    setFailed(false);
    try {
      const { AiSearchBar } = await loadAssist();
      onOpen(AiSearchBar, text);
    } catch {
      setOpening(false);
      setFailed(true);
    }
  }

  if (!mounted) return null;

  return createPortal(
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-7 pt-2 transition-opacity duration-300"
      style={{ opacity: nearBottom ? 0 : 1 }}
    >
      <div
        className="ai-pill pointer-events-auto flex w-full max-w-lg flex-col overflow-hidden rounded-2xl shadow-2xl transition-all duration-300 ease-out"
        style={{
          maxHeight: "3rem",
          pointerEvents: nearBottom ? "none" : "auto",
        }}
      >
        <div className="flex items-center gap-2 px-5 py-2.5">
          <input
            type="text"
            ref={inputRef}
            readOnly={opening}
            onFocus={() => { void loadAssist().catch(() => {}); }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.nativeEvent.isComposing && event.currentTarget.value.trim()) {
                void open();
              }
            }}
            placeholder="Ask Ciao!"
            className="ai-chat-input ai-pill-input flex-1 bg-transparent text-[13px] outline-none"
          />
          <div className="flex items-center gap-1.5">
            {failed && <span role="alert" className="text-xs">Retry</span>}
            <kbd className="ai-pill-kbd hidden items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] sm:flex">
              Ctrl+I
            </kbd>
            <button
              type="button"
              disabled={opening}
              onClick={open}
              aria-label="Ask Ciao!"
              className="ai-pill-btn flex size-7 items-center justify-center rounded-full transition-colors"
            >
              {opening ? "…" : <ArrowRight className="size-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function LazyAiSearchBar() {
  const [active, setActive] = useState<{ Bar: AssistBar; text: string } | null>(null);
  if (active) return <active.Bar initialInput={active.text} />;
  return <CollapsedPill onOpen={(Bar, text) => setActive({ Bar, text })} />;
}
