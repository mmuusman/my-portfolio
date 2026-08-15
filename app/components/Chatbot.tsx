"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

type ChatMessage = {
  id: number;
  role: "bot" | "user";
  text: string;
};

const WELCOME =
  "Hi — I’m the assistant for Mian Muhammad Usman. Ask about his work, stack, or how to get in touch.";

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 0, role: "bot", text: WELCOME },
  ]);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
    inputRef.current?.focus();
  }, [open, messages]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = input.trim();
    if (!text) return;

    const userMessage: ChatMessage = {
      id: Date.now(),
      role: "user",
      text,
    };

    setMessages((current) => [
      ...current,
      userMessage,
      {
        id: Date.now() + 1,
        role: "bot",
        text: "Thanks for reaching out. Mian Muhammad Usman will follow up — feel free to ask anything else.",
      },
    ]);
    setInput("");
  }

  return (
    <div className="pointer-events-none fixed right-5 bottom-5 z-50 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {open && (
        <section
          aria-label="Chat with Mian Muhammad Usman's assistant"
          className="pointer-events-auto flex h-[min(28rem,70vh)] w-[min(22rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-black/[.08] bg-white/70 shadow-[0_24px_80px_-24px_rgba(0,0,0,0.45)] backdrop-blur-xl dark:border-white/[.145] dark:bg-zinc-950/70 dark:shadow-[0_24px_80px_-20px_rgba(0,0,0,0.8)]"
        >
          <header className="flex items-center justify-between border-b border-black/[.06] px-4 py-3 dark:border-white/[.08]">
            <div className="flex items-center gap-3">
              <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-black text-[11px] font-semibold tracking-tight text-white dark:bg-zinc-50 dark:text-black">
                MU
                <span className="absolute -right-0.5 -bottom-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-white dark:ring-zinc-950" />
              </span>
              <div>
                <p className="text-sm font-semibold tracking-tight text-black dark:text-zinc-50">
                  AI Assistant
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Mian Muhammad Usman
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full p-1.5 text-zinc-500 transition-colors hover:bg-black/[.04] hover:text-black dark:text-zinc-400 dark:hover:bg-white/[.08] dark:hover:text-zinc-50"
              aria-label="Close chat"
            >
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden>
                <path
                  d="M4 4l8 8M12 4l-8 8"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </header>

          <div
            ref={listRef}
            className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 py-4"
          >
            {messages.map((message) => (
              <p
                key={message.id}
                className={
                  message.role === "bot"
                    ? "max-w-[90%] self-start rounded-2xl rounded-tl-md border border-black/[.06] bg-black/[.04] px-3.5 py-2.5 text-sm leading-6 text-zinc-700 dark:border-white/[.08] dark:bg-white/[.06] dark:text-zinc-300"
                    : "max-w-[90%] self-end rounded-2xl rounded-tr-md bg-black px-3.5 py-2.5 text-sm leading-6 text-white dark:bg-zinc-50 dark:text-black"
                }
              >
                {message.text}
              </p>
            ))}
          </div>

          <form
            onSubmit={handleSubmit}
            className="border-t border-black/[.06] p-3 dark:border-white/[.08]"
          >
            <label className="sr-only" htmlFor="chatbot-input">
              Message Mian Muhammad Usman’s assistant
            </label>
            <div className="flex items-center gap-2 rounded-full border border-black/[.08] bg-white/80 px-2 py-1 dark:border-white/[.145] dark:bg-black/50">
              <input
                id="chatbot-input"
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Type a message…"
                className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-black outline-none placeholder:text-zinc-400 dark:text-zinc-50 dark:placeholder:text-zinc-500"
                autoComplete="off"
              />
              <button
                type="submit"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc]"
                aria-label="Send message"
              >
                <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden>
                  <path
                    d="M3 8h10M9 4l4 4-4 4"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="pointer-events-auto flex h-14 w-14 items-center justify-center rounded-full bg-foreground text-background shadow-[0_12px_40px_-12px_rgba(0,0,0,0.55)] transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc]"
        aria-expanded={open}
        aria-label={open ? "Close chat" : "Open AI chat"}
      >
        {open ? (
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
            <path
              d="M6 6l12 12M18 6L6 18"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden>
            <path
              d="M5 12c0-3.87 3.58-7 8-7s8 3.13 8 7-3.58 7-8 7c-.7 0-1.38-.08-2.02-.23L7 20l.9-3.4C6.15 15.4 5 13.82 5 12Z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M10 12h.01M13 12h.01M16 12h.01"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
        )}
      </button>
    </div>
  );
}
