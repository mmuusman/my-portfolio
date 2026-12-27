"use client";

import { Eraser, Sparkles, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { Answer, Composer, Problem, Thinking } from "@/components/ai/conversation";
import { Dialog } from "@/components/ui/dialog";
import { profile } from "@/data/profile";
import { projectBySlug } from "@/data/projects";
import { experienceOf, studioBySlug } from "@/data/studios";
import { concierge } from "@/lib/ai/chat";
import type { ChatContext } from "@/lib/ai/contract";
import { ui } from "@/lib/ui-store";
import { useHash } from "@/lib/use-hash";

const GENERAL = ["What does Usman specialize in?", "Which project should I explore first?", "What AI integrations has he built?", "Summarize his education", "How can I contact him?"];
const ABOUT_PROJECT = ["Explain the architecture of this project", "Which technologies does it use?", "What engineering decisions stand out?", "What are its limits?"];

const NARROW = "(max-width: 639px)";
const watchWidth = (notify: () => void) => {
  const query = window.matchMedia(NARROW);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};

function Panel({ context, close, follow }: { context?: ChatContext; close: () => void; follow?: () => void }) {
  const { messages, busy } = concierge.useStore();
  const scroller = useRef<HTMLDivElement>(null);
  const project = context && context.kind !== "lab" ? projectBySlug(context.slug) : undefined;
  const studio = context?.kind === "studio" ? studioBySlug(context.slug) : undefined;

  useEffect(() => {
    // Bring the newest question to the top, so a long answer is read from its start.
    const box = scroller.current;
    const last = box?.querySelector<HTMLElement>("[data-question]:last-of-type");
    if (box) box.scrollTop = last ? last.offsetTop - 16 : 0;
  }, [messages.length, busy]);

  return (
    <div className="flex h-full flex-col bg-surface">
      <div className="flex items-center gap-2 border-b border-line py-2.5 pl-4 pr-2.5">
        <Sparkles className="size-5 shrink-0 text-accent" aria-hidden="true" />
        <div className="min-w-0 flex-1 pl-1">
          <h2 className="title text-base">Portfolio assistant</h2>
          <p className="truncate text-[13px] text-muted">{studio ? `In the ${studio.title}` : project ? `Reading about ${project.short}` : "An AI, not Usman himself"}</p>
        </div>
        {messages.length ? (
          <button type="button" className="btn btn-line btn-small btn-icon" onClick={concierge.clear} aria-label="Clear the conversation">
            <Eraser className="size-4" aria-hidden="true" />
          </button>
        ) : null}
        <button type="button" className="btn btn-line btn-small btn-icon" onClick={close} aria-label="Close assistant">
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div ref={scroller} className="relative min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-4" data-lenis-prevent tabIndex={0} role="log" aria-label="Conversation">
        {messages.length === 0 ? (
          <div>
            <p className="leading-7 text-muted">
              Ask about Usman&apos;s projects, skills or experience. I am an AI assistant and answer from the records on this site. Please do not send private information.
            </p>
            <ul className="mt-4 space-y-2">
              {(studio ? studio.ask : project ? ABOUT_PROJECT : GENERAL).map((question) => (
                <li key={question}>
                  <button type="button" className="choice w-full !justify-start !whitespace-normal text-left" onClick={() => {
                      // This button is about to disappear, so focus moves to the conversation and Escape keeps working.
                      scroller.current?.focus({ preventScroll: true });
                      concierge.send(question, context);
                    }}>
                    {question}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {messages.map((message) =>
          message.role === "user" ? (
            <p key={message.id} data-question className="ml-auto w-fit max-w-[88%] rounded-xl rounded-br-sm bg-accent-soft px-3.5 py-2.5 text-[15px] leading-6 [overflow-wrap:anywhere]">
              {message.text}
            </p>
          ) : (
            <Answer key={message.id} message={message} onFollow={follow} />
          ),
        )}
        {busy ? <Thinking /> : null}
        <Problem chat={concierge} />
      </div>

      <div className="border-t border-line p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <Composer chat={concierge} context={context} label="Your question" placeholder={project ? `Ask about ${project.short}` : "Ask a question"} autoFocus />
        <p className="mt-2 px-1 text-[13px] text-muted">
          For anything important, <a className="link" href={`mailto:${profile.email}`}>email Usman</a>.
        </p>
      </div>
    </div>
  );
}

/** A side panel on wide screens, so the page stays usable next to it. A full-screen dialog on phones. */
export function Assistant() {
  const { assistant, about } = ui.useStore();
  const pathname = usePathname();
  const narrow = useSyncExternalStore(watchWidth, () => window.matchMedia(NARROW).matches, () => false);
  const hash = useHash();
  const [, slug, inStudio] = /^\/projects\/([^/]+)(\/studio)?$/.exec(pathname) ?? [];
  const studio = inStudio ? studioBySlug(slug) : undefined;
  // A studio always wins, because its demo can change while the assistant is open.
  const context: ChatContext | undefined = studio ? { kind: "studio", slug: studio.slug, view: experienceOf(studio, hash).id } : (about ?? (slug && projectBySlug(slug) ? { kind: "project", slug } : undefined));

  const close = () => {
    ui.set({ assistant: false });
    // The button that opens the assistant is hidden while it is open, so focus is returned by hand.
    requestAnimationFrame(() => (document.getElementById("studio-ask") ?? document.getElementById("assistant-button"))?.focus({ preventScroll: true }));
  };

  if (narrow) {
    return (
      <Dialog open={assistant} onClose={close} label="Portfolio assistant" bare className="m-0 h-dvh w-dvw">
        <Panel context={context} close={close} follow={close} />
      </Dialog>
    );
  }
  if (!assistant) return null;
  return (
    <div
      role="dialog"
      aria-label="Portfolio assistant"
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.stopPropagation();
        close();
      }}
      className="rise fixed bottom-4 right-4 z-[60] h-[min(42rem,calc(100dvh-6rem))] w-[25rem] overflow-hidden rounded-2xl border border-line-strong shadow-(--lift) sm:right-6"
    >
      <Panel context={context} close={close} />
    </div>
  );
}
