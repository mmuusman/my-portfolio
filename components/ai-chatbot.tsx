"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Bot, MessageCircle, Send, Sparkles, X } from "lucide-react";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
};

const SUGGESTIONS = [
  "What's Usman's tech stack?",
  "Tell me about a project",
  "What AI work does Usman do?",
];

export function AiChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, busy]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  async function submit(text: string) {
    const value = text.trim();
    if (!value || busy) return;

    setMessages((current) => [
      ...current,
      { id: crypto.randomUUID(), role: "user", text: value },
    ]);
    setInput("");
    setBusy(true);
    setError(null);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: value }),
      });
      const data = await response.json();
      const reply =
        typeof data.reply === "string" && data.reply.trim()
          ? data.reply
          : "Sorry, I am facing a connection issue right now.";

      setMessages((current) => [
        ...current,
        { id: crypto.randomUUID(), role: "assistant", text: reply },
      ]);
    } catch {
      setError("Something went wrong. Please try again.");
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          text: "Sorry, I am facing a connection issue right now.",
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close AI assistant" : "Open AI assistant"}
        aria-expanded={open}
        className={`fixed bottom-6 right-6 z-[60] grid h-14 w-14 place-items-center rounded-full bg-accent text-accent-foreground shadow-lg shadow-accent/30 transition-all duration-300 hover:scale-105 hover:shadow-accent/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
          open ? "rotate-90 scale-90 opacity-0" : "opacity-100"
        }`}
      >
        <MessageCircle className="h-6 w-6" aria-hidden="true" />
        <span className="absolute right-0 top-0 h-3 w-3 rounded-full bg-accent ring-2 ring-background">
          <span className="absolute inset-0 animate-ping rounded-full bg-accent" />
        </span>
      </button>

      <div
        className={`fixed bottom-6 right-6 z-[60] flex h-[min(34rem,calc(100dvh-3rem))] w-[min(24rem,calc(100vw-3rem))] origin-bottom-right flex-col overflow-hidden rounded-3xl border border-border bg-card/95 shadow-2xl shadow-black/50 backdrop-blur-2xl transition-all duration-300 ${
          open
            ? "pointer-events-auto scale-100 opacity-100"
            : "pointer-events-none translate-y-3 scale-95 opacity-0"
        }`}
        role="dialog"
        aria-label="AI assistant chat"
        aria-hidden={!open}
        inert={!open}
      >
        <div className="flex items-center justify-between border-b border-border/70 bg-background/40 px-4 py-3.5">
          <div className="flex items-center gap-3">
            <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-accent/15 text-accent">
              <Bot className="h-5 w-5" aria-hidden="true" />
              <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-card" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-semibold">Usman Assistant</p>
              <p className="flex items-center gap-1 text-xs text-muted">
                <Sparkles className="h-3 w-3 text-accent" aria-hidden="true" />
                {busy ? "Thinking…" : "AI • asks about Usman"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close chat"
            className="grid h-8 w-8 place-items-center rounded-lg text-muted transition-colors hover:bg-white/5 hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div
          ref={scrollRef}
          className="flex-1 space-y-4 overflow-y-auto px-4 py-4"
        >
          {messages.length === 0 && (
            <div className="flex flex-col items-center gap-3 px-2 py-6 text-center">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent/15 text-accent">
                <Bot className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="text-sm text-muted text-pretty">
                Hi! I&apos;m Mian Muhammad Usman&apos;s AI assistant. Ask me
                anything about his skills, experience, or projects.
              </p>
            </div>
          )}

          {messages.map((message) => {
            const isUser = message.role === "user";
            return (
              <div
                key={message.id}
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                {!isUser && (
                  <span className="mr-2 mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-accent/15 text-accent">
                    <Bot className="h-4 w-4" aria-hidden="true" />
                  </span>
                )}
                <div
                  className={`max-w-[80%] whitespace-pre-wrap text-pretty rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    isUser
                      ? "rounded-br-md bg-accent text-accent-foreground"
                      : "rounded-bl-md border border-border bg-background/60 text-foreground"
                  }`}
                >
                  {message.text}
                </div>
              </div>
            );
          })}

          {busy && (
            <div className="flex justify-start">
              <span className="mr-2 mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-accent/15 text-accent">
                <Bot className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-border bg-background/60 px-4 py-3">
                <Dot /> <Dot delay="150ms" /> <Dot delay="300ms" />
              </div>
            </div>
          )}

          {error && (
            <div className="flex flex-col items-start gap-2 rounded-2xl border border-red-500/30 bg-red-500/10 px-3.5 py-3">
              <p className="flex items-center gap-2 text-sm text-red-300">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                {error}
              </p>
            </div>
          )}
        </div>

        {messages.length === 0 && !busy && (
          <div className="flex flex-wrap gap-2 px-4 pb-3">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => submit(s)}
                className="rounded-full border border-border bg-background/50 px-3 py-1.5 text-xs text-muted transition-colors hover:border-accent/50 hover:text-foreground"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(input);
          }}
          className="flex items-center gap-2 border-t border-border/70 bg-background/40 p-3"
        >
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing &&
                e.keyCode !== 229
              ) {
                e.preventDefault();
                submit(input);
              }
            }}
            disabled={busy}
            placeholder={busy ? "Waiting for a reply…" : "Ask about Usman..."}
            aria-label="Message"
            className="flex-1 rounded-xl border border-border bg-card/60 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-accent/60 focus:outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={!input.trim() || busy}
            aria-label="Send message"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground transition-all hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </>
  );
}

function Dot({ delay = "0ms" }: { delay?: string }) {
  return (
    <span
      className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted"
      style={{ animationDelay: delay }}
    />
  );
}
