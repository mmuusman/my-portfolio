import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { LIMITS, type Basis, type ChatAnswer, type ChatRequest } from "./contract";
import { systemInstruction } from "./knowledge";
import { answerLinks, MAX_LINKS, resolveLinks, stripUnknownUrls } from "./links";

/** Tried in order. The first is quick and cheap, which suits short answers from given facts. */
const DEFAULT_MODELS = ["gemini-3.5-flash-lite", "gemini-3.6-flash"];
/** Per model. Two slow models still leave the visitor with an answer within about 15 seconds. */
const TIMEOUT_MS = 7_000;
/** Includes the model's own reasoning, so it is higher than the visible answer needs. */
const MAX_OUTPUT_TOKENS = 1400;

const schema = {
  type: "object",
  properties: {
    reply: { type: "string" },
    basis: { type: "string", enum: ["verified", "general", "mixed"] },
    links: { type: "array", maxItems: MAX_LINKS, items: { type: "string", enum: [...answerLinks.keys()] } },
  },
  required: ["reply", "basis", "links"],
};

/** Turns the model's text into an answer, or null if it is not one. Never trusts its shape. */
export function parseAnswer(text: string | undefined): ChatAnswer | null {
  if (!text) return null;
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof data !== "object" || data === null) return null;
  const { reply, basis, links } = data as Record<string, unknown>;
  if (typeof reply !== "string" || !reply.trim()) return null;
  const known: Basis[] = ["verified", "general", "mixed"];
  return {
    reply: stripUnknownUrls(reply.trim()).slice(0, LIMITS.answer),
    basis: known.includes(basis as Basis) ? (basis as Basis) : "mixed",
    links: resolveLinks(links),
    source: "gemini",
  };
}

const statusOf = (error: unknown) => (typeof error === "object" && error !== null && "status" in error ? String(error.status) : error instanceof Error ? error.name : "unknown");

/** GEMINI_MODEL replaces the list, so a retired model can be swapped without a code change. */
const models = () => {
  const chosen = process.env.GEMINI_MODEL?.split(",").map((name) => name.trim()).filter(Boolean).slice(0, 2);
  return chosen?.length ? chosen : DEFAULT_MODELS;
};

/**
 * Asks Gemini, moving to the second model if the first is overloaded or slow.
 * Returns null when neither gives a usable reply, and the caller then answers
 * from the built-in index.
 */
export async function askGemini({ messages, context }: ChatRequest): Promise<ChatAnswer | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  const ai = new GoogleGenAI({ apiKey });
  for (const model of models()) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: messages.map((turn) => ({ role: turn.role === "user" ? "user" : "model", parts: [{ text: turn.text }] })),
        config: {
          systemInstruction: systemInstruction(context),
          maxOutputTokens: MAX_OUTPUT_TOKENS,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseJsonSchema: schema,
          abortSignal: AbortSignal.timeout(TIMEOUT_MS),
        },
      });
      const answer = parseAnswer(response.text);
      if (answer) return answer;
      console.warn(`[chat] ${model} returned an unusable reply.`);
    } catch (error) {
      const status = statusOf(error);
      // The status is enough to diagnose a problem. Questions and keys are never logged.
      console.warn(`[chat] ${model} did not answer (${status}).`);
      // A bad key or a spent quota will not improve with another model.
      if (status === "401" || status === "403") return null;
    }
  }
  return null;
}
