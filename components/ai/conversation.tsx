"use client";

import { ArrowUp, ArrowUpRight, RotateCcw, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { RichText } from "@/components/ai/rich-text";
import type { Chat, Message } from "@/lib/ai/chat";
import { LIMITS, type AnswerLink, type ChatContext } from "@/lib/ai/contract";

const BASIS = { verified: "From this site's records", general: "General explanation", mixed: "Site records and general explanation" };

function LinkChip({ link, onFollow }: { link: AnswerLink; onFollow?: () => void }) {
  const className = "choice !min-h-9 !px-3 !text-[13px]";
  if (link.href.startsWith("/")) {
    return (
      <Link href={link.href} className={className} onClick={onFollow}>
        {link.label}
      </Link>
    );
  }
  const web = link.href.startsWith("https://");
  return (
    <a href={link.href} className={className} {...(web ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {link.label}
      {web ? (
        <>
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </>
      ) : null}
    </a>
  );
}

export function Answer({ message, onFollow }: { message: Message; onFollow?: () => void }) {
  return (
    <div className="text-[15px] text-muted">
      <RichText text={message.text} />
      {message.links?.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {message.links.map((link) => (
            <LinkChip key={link.href} link={link} onFollow={onFollow} />
          ))}
        </div>
      ) : null}
      <p className="mt-2.5 text-[13px]">
        {BASIS[message.basis ?? "mixed"]}. {message.source === "index" ? "Answered by the built-in index, without a language model." : "Written by Gemini. It can make mistakes."}
      </p>
    </div>
  );
}

/** Seconds left until `until`, updated every second. */
function useCountdown(until: number | undefined) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!until) return;
    const timer = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(timer);
  }, [until]);
  return until ? Math.max(0, Math.ceil((until - now) / 1000)) : 0;
}

export function Problem({ chat }: { chat: Chat }) {
  const { error } = chat.useStore();
  const left = useCountdown(error?.until);
  if (!error) return null;
  return (
    <div role="alert" className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-bad/40 bg-bad-soft px-3.5 py-2.5 text-sm">
      <TriangleAlert className="size-4 shrink-0 text-bad" aria-hidden="true" />
      <span className="min-w-0 flex-1">{error.message}</span>
      <button type="button" className="btn btn-line btn-small" disabled={left > 0} onClick={chat.retry}>
        <RotateCcw className="size-3.5" aria-hidden="true" /> {left > 0 ? `Try again in ${left > 90 ? `${Math.ceil(left / 60)} min` : `${left} s`}` : "Try again"}
      </button>
    </div>
  );
}

export function Thinking() {
  return (
    <p className="flex items-center gap-3 text-sm text-muted">
      <span className="flex gap-1" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-1.5 animate-pulse rounded-full bg-accent" style={{ animationDelay: `${i * 180}ms` }} />
        ))}
      </span>
      Reading the site&apos;s records…
    </p>
  );
}

export function Composer({ chat, context, label, placeholder, autoFocus }: { chat: Chat; context?: ChatContext; label: string; placeholder: string; autoFocus?: boolean }) {
  const { busy } = chat.useStore();
  const [text, setText] = useState("");
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    if (chat.send(text, context)) setText("");
  };
  return (
    <form onSubmit={submit} className="flex items-end gap-2">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <textarea
        ref={field}
        id={id}
        rows={1}
        value={text}
        autoFocus={autoFocus}
        maxLength={LIMITS.question}
        placeholder={placeholder}
        enterKeyHint="send"
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) submit(event as unknown as FormEvent);
        }}
        className="field max-h-32 min-h-12 flex-1 resize-none [field-sizing:content]"
        data-lenis-prevent
      />
      <button type="submit" className="btn btn-solid btn-icon size-12! shrink-0" disabled={busy || !text.trim()} aria-label="Send question">
        <ArrowUp className="size-5" aria-hidden="true" />
      </button>
    </form>
  );
}
