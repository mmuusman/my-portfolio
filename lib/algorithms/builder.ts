import type { SystemModel, SystemNode } from "@/data/architectures";

export type PartId = "client" | "frontend" | "api" | "auth" | "database" | "retrieval" | "model";
export type Link = [PartId, PartId];
export type Design = { parts: PartId[]; links: Link[] };
export type Finding = { level: "problem" | "advice" | "good"; text: string; parts: PartId[] };

export const parts: Record<PartId, SystemNode & { id: PartId }> = {
  client: { id: "client", kind: "client", label: "Client", tech: "Browser or phone", role: "Where the person is.", x: -3, z: 0.7 },
  frontend: { id: "frontend", kind: "frontend", label: "Frontend", tech: "React interface", role: "Shows state and collects input.", x: -1.6, z: -0.9 },
  api: { id: "api", kind: "gateway", label: "Backend API", tech: "Node.js route", role: "Validates, coordinates and keeps secrets.", x: -0.3, z: 0.8 },
  auth: { id: "auth", kind: "auth", label: "Auth", tech: "Sessions and roles", role: "Confirms who is calling.", x: 0.4, z: -1.6 },
  database: { id: "database", kind: "database", label: "Database", tech: "Product data", role: "The source of truth.", x: 2, z: -0.7 },
  retrieval: { id: "retrieval", kind: "service", label: "Retrieval", tech: "Search over records", role: "Finds the records a question needs.", x: 1.2, z: 1.8 },
  model: { id: "model", kind: "ai", label: "Model", tech: "LLM API", role: "Writes language from what it is given.", x: 3, z: 1 },
};
export const partOrder = Object.keys(parts) as PartId[];

const full: Design = {
  parts: ["client", "frontend", "api", "auth", "database", "retrieval", "model"],
  links: [["client", "frontend"], ["frontend", "api"], ["api", "auth"], ["api", "retrieval"], ["retrieval", "database"], ["api", "model"]],
};
export const presets: { id: string; name: string; design: Design }[] = [
  { id: "empty", name: "Start small", design: { parts: ["client", "frontend"], links: [["client", "frontend"]] } },
  { id: "rag", name: "RAG assistant", design: full },
  { id: "risky", name: "Find the mistakes", design: { parts: ["client", "frontend", "database", "model", "retrieval"], links: [["client", "frontend"], ["frontend", "model"], ["frontend", "database"]] } },
];

export const linked = (design: Design, a: PartId, b: PartId) => design.links.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

export function toggleLink(design: Design, a: PartId, b: PartId): Design {
  if (a === b) return design;
  return linked(design, a, b)
    ? { ...design, links: design.links.filter(([x, y]) => !((x === a && y === b) || (x === b && y === a))) }
    : { ...design, links: [...design.links, partOrder.indexOf(a) < partOrder.indexOf(b) ? [a, b] : [b, a]] };
}

export function togglePart(design: Design, id: PartId): Design {
  return design.parts.includes(id)
    ? { parts: design.parts.filter((part) => part !== id), links: design.links.filter((link) => !link.includes(id)) }
    : { ...design, parts: partOrder.filter((part) => part === id || design.parts.includes(part)) };
}

/** Every part reachable from `start`, optionally without passing through `without`. */
function reach(design: Design, start: PartId, without?: PartId) {
  const seen = new Set<PartId>([start]);
  const queue = [start];
  for (const part of queue) {
    for (const link of design.links) {
      if (!link.includes(part)) continue;
      const next = link[0] === part ? link[1] : link[0];
      if (seen.has(next) || next === without) continue;
      seen.add(next);
      queue.push(next);
    }
  }
  return seen;
}

/** Checks a design against common rules for applications that use a language model. */
export function review(design: Design): Finding[] {
  const has = (id: PartId) => design.parts.includes(id);
  const joined = (a: PartId, b: PartId) => linked(design, a, b);
  const findings: Finding[] = [];
  const problem = (text: string, ...ids: PartId[]) => findings.push({ level: "problem", text, parts: ids });
  const advice = (text: string, ...ids: PartId[]) => findings.push({ level: "advice", text, parts: ids });
  const good = (text: string, ...ids: PartId[]) => findings.push({ level: "good", text, parts: ids });

  if (!has("client") || !has("frontend")) problem("People need a client and a frontend to use this.", "client", "frontend");
  else if (!joined("client", "frontend")) problem("The client is not connected to the frontend.", "client", "frontend");

  for (const outer of ["client", "frontend"] as const) {
    if (joined(outer, "model")) problem(`The ${outer} calls the model directly, so its API key would be visible to everyone. Route the call through the backend.`, outer, "model");
    if (joined(outer, "database")) problem(`The ${outer} talks to the database directly. That is only safe with strict access rules in the database itself.`, outer, "database");
    if (joined(outer, "retrieval")) problem(`The ${outer} calls retrieval directly, so nothing checks what it may read.`, outer, "retrieval");
  }
  if (joined("client", "api")) advice("The client skips the frontend. That suits a mobile app or a public API.", "client", "api");
  if (joined("model", "database")) problem("The model reaches the database directly. Text can steer a model, so let the backend choose what it may read.", "model", "database");

  if (has("model") && !has("api")) problem("A model needs a backend to hold its key, set limits and check its output.", "model", "api");
  if (has("retrieval") && !joined("retrieval", "database")) problem("Retrieval has nothing to search. Connect it to the database.", "retrieval", "database");
  if (has("retrieval") && !has("model")) advice("Retrieval without a model is ordinary search, which may be all you need.", "retrieval");
  if (has("api") && has("database") && !has("auth")) advice("Nothing confirms who is calling. Add auth before storing private data.", "api", "auth");
  if (has("auth") && has("api") && !joined("api", "auth")) problem("Auth is present but the backend never asks it.", "api", "auth");

  if (has("client")) {
    const seen = reach(design, "client");
    const alone = design.parts.filter((part) => !seen.has(part) && !findings.some((item) => item.level === "problem" && item.parts.includes(part)));
    if (alone.length) problem(`Not connected to anything a person can reach: ${alone.map((part) => parts[part].label).join(", ")}.`, ...alone);
  }

  const direct = (["model", "database", "retrieval"] as const).filter((part) => has(part) && has("api") && !reach(design, "client", "api").has(part) && reach(design, "client").has(part));
  if (direct.length) good(`${direct.map((part) => parts[part].label).join(", ")}: only reachable through the backend, so keys and data stay on the server.`, "api", ...direct);
  if (has("model") && joined("api", "model") && joined("retrieval", "database") && (joined("api", "retrieval") || joined("retrieval", "model"))) good("This is retrieval-augmented generation: find the records first, then let the model answer from them.", "retrieval", "model", "database");
  return findings;
}

/** What happens to a request in this design, in order. */
export function describe(design: Design): string {
  const joined = (a: PartId, b: PartId) => linked(design, a, b);
  const said: string[] = [];
  if (joined("client", "frontend")) said.push("The person uses the frontend");
  if (joined("frontend", "api") || joined("client", "api")) said.push("their request goes to the backend");
  if (joined("api", "auth")) said.push("auth confirms who they are");
  if (joined("api", "retrieval") && joined("retrieval", "database")) said.push("retrieval finds matching records in the database");
  else if (joined("api", "database")) said.push("the backend reads the database");
  if (joined("api", "model")) said.push("the model writes an answer that the backend checks");
  if (said.length < 2) return "Connect the parts to see how a request would travel.";
  const last = said.pop();
  return `${said.join(", ")}, and ${last}.`;
}

export const toSystem = (design: Design): SystemModel => ({
  id: `design:${design.parts.join()}|${design.links.map((link) => link.join("-")).join()}`,
  name: "Your design",
  conceptual: true,
  summary: "",
  nodes: design.parts.map((part) => parts[part]),
  edges: design.links,
  steps: [],
});
