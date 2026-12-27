import { createStore } from "@/lib/store";
import { LIMITS, type AnswerLink, type Basis, type ChatAnswer, type ChatContext, type ChatFailure } from "./contract";

export type Message = { id: number; role: "user" | "assistant"; text: string; links?: AnswerLink[]; basis?: Basis; source?: ChatAnswer["source"] };
export type ChatState = {
  messages: Message[];
  busy: boolean;
  error: { message: string; /** Time (ms) after which asking again can work. */ until?: number } | null;
};

/** Messages kept on screen. Only the last few are sent with a question. */
const KEEP = 40;

/** One conversation. It lives in memory only and is gone when the page is closed. */
export function createChat() {
  const store = createStore<ChatState>({ messages: [], busy: false, error: null });
  let id = 0;
  let context: ChatContext | undefined;
  let running: AbortController | null = null;

  async function request() {
    running?.abort();
    const controller = (running = new AbortController());
    store.set({ busy: true, error: null });
    try {
      if (!navigator.onLine) throw new Error("You are offline. Your question is still here.");
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: store.get().messages.slice(-LIMITS.turns).map(({ role, text }) => ({ role, text })), context }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(30_000)]),
      });
      const data = (await response.json().catch(() => null)) as ChatAnswer | ChatFailure | null;
      if (controller.signal.aborted) return;
      if (!data || "error" in data || typeof data.reply !== "string") {
        const failure = data && "error" in data ? data.error : null;
        store.set({ busy: false, error: { message: failure?.message ?? "The assistant did not reply.", until: failure?.retryAfter ? Date.now() + failure.retryAfter * 1000 : undefined } });
        return;
      }
      store.set({ busy: false, messages: [...store.get().messages, { id: ++id, role: "assistant" as const, text: data.reply, links: data.links, basis: data.basis, source: data.source }].slice(-KEEP) });
    } catch (error) {
      if (controller.signal.aborted) return;
      store.set({ busy: false, error: { message: error instanceof Error && error.message.startsWith("You are offline") ? error.message : "The assistant could not be reached." } });
    }
  }

  return {
    useStore: store.useStore,
    send(question: string, about?: ChatContext) {
      const text = question.trim().slice(0, LIMITS.question);
      if (!text || store.get().busy) return false;
      context = about;
      // An unanswered question is replaced, so turns keep alternating.
      const { messages } = store.get();
      const settled = messages.at(-1)?.role === "user" ? messages.slice(0, -1) : messages;
      store.set({ messages: [...settled, { id: ++id, role: "user" as const, text }].slice(-KEEP) });
      void request();
      return true;
    },
    retry: () => void request(),
    clear() {
      running?.abort();
      store.set({ messages: [], busy: false, error: null });
    },
  };
}

export type Chat = ReturnType<typeof createChat>;

/** The site-wide assistant's conversation. It survives moving between pages. */
export const concierge = createChat();
