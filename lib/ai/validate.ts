import { projectBySlug } from "@/data/projects";
import { LIMITS, type ChatContext, type ChatRequest, type ChatTurn } from "./contract";
import { labTopics } from "./lab-topics";

/** Removes control characters and collapses runaway blank lines. */
const clean = (text: string) =>
  text
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

function readContext(value: unknown): ChatContext | undefined {
  if (!isObject(value)) return undefined;
  if (value.kind === "project" && typeof value.slug === "string" && projectBySlug(value.slug)) return { kind: "project", slug: value.slug };
  if (value.kind === "lab" && typeof value.topic === "string" && Object.hasOwn(labTopics, value.topic)) return { kind: "lab", topic: value.topic as keyof typeof labTopics };
  return undefined;
}

/** Checks an untrusted request body and returns a bounded, clean copy of it, or a message for the visitor. */
export function parseChatRequest(raw: string): ChatRequest | { problem: string } {
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return { problem: "The question could not be read." };
  }
  if (!isObject(body) || !Array.isArray(body.messages)) return { problem: "Please type a question." };

  const turns: ChatTurn[] = [];
  for (const item of body.messages.slice(-LIMITS.turns)) {
    if (!isObject(item) || typeof item.text !== "string" || (item.role !== "user" && item.role !== "assistant")) return { problem: "The conversation could not be read." };
    const text = clean(item.text).slice(0, item.role === "user" ? LIMITS.question + 1 : LIMITS.answer);
    if (text) turns.push({ role: item.role, text });
  }
  // A conversation has to open with the visitor.
  while (turns[0]?.role === "assistant") turns.shift();
  const last = turns.at(-1);
  if (!last || last.role !== "user") return { problem: "Please type a question." };
  if (turns.some((turn) => turn.role === "user" && turn.text.length > LIMITS.question)) return { problem: `Please keep questions under ${LIMITS.question} characters.` };
  return { messages: turns, context: readContext(body.context) };
}
