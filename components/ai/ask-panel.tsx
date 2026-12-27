"use client";

import { useState } from "react";
import { Answer, Composer, Problem, Thinking } from "@/components/ai/conversation";
import { createChat } from "@/lib/ai/chat";
import type { ChatContext } from "@/lib/ai/contract";

/** A question box tied to one project or lab demo. Each has its own short conversation. */
export function AskPanel({ context, title, label = title, intro, suggestions }: { context: ChatContext; title: string; /** Set when several panels on a page share a title. */ label?: string; intro: string; suggestions: string[] }) {
  const [chat] = useState(createChat);
  const { messages, busy } = chat.useStore();
  return (
    <section aria-label={label} className="panel p-5 sm:p-6">
      <h3 className="title text-xl">{title}</h3>
      <p className="mt-1.5 text-sm leading-6 text-muted">{intro}</p>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Suggested questions">
        {suggestions.map((question) => (
          <button key={question} type="button" className="choice !whitespace-normal text-left" disabled={busy} onClick={() => chat.send(question, context)}>
            {question}
          </button>
        ))}
      </div>
      <div className="mt-4 space-y-5" aria-live="polite">
        {messages.map((message) =>
          message.role === "user" ? (
            <p key={message.id} className="border-t border-line pt-5 font-medium [overflow-wrap:anywhere]">
              {message.text}
            </p>
          ) : (
            <Answer key={message.id} message={message} />
          ),
        )}
        {busy ? <Thinking /> : null}
      </div>
      <div className="mt-4 space-y-3">
        <Problem chat={chat} />
        <Composer chat={chat} context={context} label={label} placeholder="Ask your own question" />
      </div>
    </section>
  );
}
