import type { SystemModel } from "@/data/architectures";

/** A simulated AI request. The checks and status codes are real practice; the timings are illustrative. */
export type RequestInput = {
  payload: "valid" | "empty" | "large";
  token: "valid" | "missing" | "expired";
  traffic: "normal" | "burst";
  database: "up" | "down";
  model: "up" | "slow" | "off";
};
export type Outcome = "ok" | "stopped" | "fallback";
export type JourneyStep = { node: string; title: string; detail: string; ms: number; outcome: Outcome };
export type Journey = { steps: JourneyStep[]; status: number; statusText: string; body: Record<string, unknown>; total: number; blocked: string | null };

export const defaultRequest: RequestInput = { payload: "valid", token: "valid", traffic: "normal", database: "up", model: "up" };

export const journeySystem: SystemModel = {
  id: "journey",
  name: "One API request",
  conceptual: true,
  summary: "",
  nodes: [
    { id: "browser", kind: "client", label: "Browser", tech: "fetch()", role: "Sends the question and waits.", x: -2.9, z: 0.3 },
    { id: "route", kind: "gateway", label: "API route", tech: "POST /api/ask", role: "Coordinates every check.", x: -0.7, z: 0.3 },
    { id: "validate", kind: "service", label: "Validation", tech: "Size, type, shape", role: "Refuses malformed input.", x: -1.5, z: -1.6 },
    { id: "auth", kind: "auth", label: "Identity", tech: "Token and rate limit", role: "Confirms the caller.", x: 0.7, z: -1.6 },
    { id: "db", kind: "database", label: "Database", tech: "Relevant rows", role: "Supplies the facts.", x: 1.7, z: 1.5 },
    { id: "model", kind: "ai", label: "Model", tech: "LLM API", role: "Writes the answer.", x: 2.9, z: -0.4 },
  ],
  edges: [["browser", "route"], ["route", "validate"], ["route", "auth"], ["route", "db"], ["route", "model"]],
  steps: [],
};

export function simulateRequest(input: RequestInput): Journey {
  const steps: JourneyStep[] = [];
  const add = (node: string, title: string, detail: string, ms: number, outcome: Outcome = "ok") => steps.push({ node, title, detail, ms, outcome });
  const finish = (status: number, statusText: string, body: Record<string, unknown>, blocked: string | null = null): Journey => {
    add("browser", `Response: ${status} ${statusText}`, status < 400 ? "The interface shows the answer as text, never as code." : "The interface explains what happened and what to do next.", 24, status < 400 ? "ok" : "stopped");
    return { steps, status, statusText, body, blocked, total: steps.reduce((sum, step) => sum + step.ms, 0) };
  };

  add("route", "Request arrives", "The route reads the method, content type and declared size before touching the body.", 38);

  if (input.payload === "large") {
    add("validate", "Body is over the size limit", "It is refused before parsing, so a huge payload costs almost nothing.", 1, "stopped");
    return finish(413, "Content Too Large", { error: "Request too large." }, "validate");
  }
  if (input.payload === "empty") {
    add("validate", "Question is empty", "The shape is checked on the server even though the form checks it too.", 2, "stopped");
    return finish(400, "Bad Request", { error: "Please type a question." }, "validate");
  }
  add("validate", "Input is valid", "The body has the expected shape, type and length.", 2);

  if (input.token !== "valid") {
    add("auth", input.token === "missing" ? "No session token" : "Session token has expired", "The request stops before any data is read.", 6, "stopped");
    return finish(401, "Unauthorized", { error: input.token === "missing" ? "Please sign in." : "Your session has expired." }, "auth");
  }
  if (input.traffic === "burst") {
    add("auth", "Too many requests", "The caller is known but over the limit, so no paid model call is made.", 5, "stopped");
    return finish(429, "Too Many Requests", { error: "Please wait a moment.", retryAfterSeconds: 42 }, "auth");
  }
  add("auth", "Caller is confirmed", "The token is valid and the caller is within the rate limit.", 9);

  if (input.database === "down") {
    add("db", "Database does not answer", "Without facts the model would guess, so the request ends with an honest error.", 1200, "stopped");
    return finish(503, "Service Unavailable", { error: "This is temporarily unavailable. Please try again." }, "db");
  }
  add("db", "Relevant rows are fetched", "Only records this caller may see are selected.", 34);

  if (input.model === "off") {
    add("model", "Model is not configured", "The route notices at once and builds a simpler answer from the rows.", 1, "fallback");
    return finish(200, "OK", { answer: "Here are the matching records…", source: "fallback" });
  }
  if (input.model === "slow") {
    add("model", "Model passes the time limit", "The call is cancelled and a simpler answer is built from the rows.", 8000, "fallback");
    return finish(200, "OK", { answer: "Here are the matching records…", source: "fallback" });
  }
  add("model", "Model writes an answer", "It receives rules, the rows and the question, with a cap on output length.", 1350);
  return finish(200, "OK", { answer: "Two laptops under your budget are in stock…", source: "model" });
}
