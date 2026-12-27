/** The shape of requests and answers, shared by the browser and the server. */
export type LabTopic = "network" | "search" | "agents" | "request" | "builder";
/** A studio is a project with one of its demos open. */
export type ChatContext = { kind: "project"; slug: string } | { kind: "studio"; slug: string; view: string } | { kind: "lab"; topic: LabTopic };
export type ChatTurn = { role: "user" | "assistant"; text: string };
export type ChatRequest = { messages: ChatTurn[]; context?: ChatContext };

export type AnswerLink = { label: string; href: string };
/** verified: from this site's records. general: textbook knowledge. mixed: some of each. */
export type Basis = "verified" | "general" | "mixed";
export type ChatAnswer = { reply: string; links: AnswerLink[]; basis: Basis; source: "gemini" | "index" };

export type ChatErrorCode = "forbidden" | "invalid" | "too_large" | "rate_limited" | "server";
export type ChatFailure = { error: { code: ChatErrorCode; message: string; retryAfter?: number } };

export const LIMITS = {
  /** Turns sent with a question. Older ones are dropped, so memory and cost stay bounded. */
  turns: 8,
  question: 600,
  answer: 1600,
  bodyBytes: 16_384,
} as const;
