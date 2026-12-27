import { expect, test } from "@playwright/test";
import { answerLinks, resolveLinks, stripUnknownUrls } from "@/lib/ai/links";
import { LIMITS } from "@/lib/ai/contract";
import { parseAnswer } from "@/lib/ai/gemini";
import { systemInstruction } from "@/lib/ai/knowledge";
import { labTopics } from "@/lib/ai/lab-topics";
import { parseChatRequest } from "@/lib/ai/validate";
import { defaultRequest, simulateRequest, type RequestInput } from "@/lib/algorithms/request";
import { clientId, consume, resetRateLimit } from "@/lib/rate-limit";

const json = (value: unknown) => JSON.stringify(value);

test("the model can only point to allowlisted places", () => {
  expect(resolveLinks(["project-rovado", "https://evil.example", "javascript:alert(1)", 4, "project-rovado"]).map((link) => link.href)).toEqual(["/projects/rovado"]);
  expect(resolveLinks("projects")).toEqual([]);
  expect(resolveLinks([...answerLinks.keys()])).toHaveLength(3);
  for (const { href } of answerLinks.values()) expect(href).toMatch(/^(\/|https:\/\/|mailto:)/);
});

test("invented web addresses are removed from the text", () => {
  expect(stripUnknownUrls("See https://evil.example/x and www.bad.example.")).toBe("See (link removed) and (link removed)");
  expect(stripUnknownUrls("Live at https://rovado.vercel.app.")).toContain("https://rovado.vercel.app");
});

test("model replies are checked, not trusted", () => {
  expect(parseAnswer(undefined)).toBeNull();
  expect(parseAnswer("not json")).toBeNull();
  expect(parseAnswer(json({ reply: "  " }))).toBeNull();
  expect(parseAnswer(json({ reply: "Hi", basis: "certain", links: ["nowhere", "contact"] }))).toMatchObject({ reply: "Hi", basis: "mixed", links: [{ href: "/contact" }], source: "gemini" });
  expect(parseAnswer(json({ reply: "x".repeat(9000), basis: "general", links: [] }))!.reply).toHaveLength(LIMITS.answer);
});

test("requests are bounded and cleaned", () => {
  const turns = Array.from({ length: 30 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", text: `turn ${i}` }));
  const parsed = parseChatRequest(json({ messages: [...turns, { role: "user", text: "last\u0000 one" }], context: { kind: "project", slug: "../etc" } }));
  if ("problem" in parsed) throw new Error(parsed.problem);
  expect(parsed.messages.length).toBeLessThanOrEqual(LIMITS.turns);
  expect(parsed.messages[0].role).toBe("user");
  expect(parsed.messages.at(-1)!.text).toBe("last one");
  expect(parsed.context).toBeUndefined();
  for (const bad of ["", "[]", "null", json({ messages: [{ role: "assistant", text: "hi" }] }), json({ messages: [{ role: "system", text: "hi" }] })]) expect("problem" in parseChatRequest(bad)).toBe(true);
  expect("problem" in parseChatRequest(json({ messages: [{ role: "user", text: "hi" }], context: { kind: "lab", topic: "constructor" } }))).toBe(false);
});

test("facts include the project being read and no environment values", () => {
  const text = systemInstruction({ kind: "project", slug: "rovado" });
  expect(text).toContain("THE VISITOR IS READING ABOUT THIS PROJECT");
  expect(text).toContain("simulated Stripe sandbox");
  expect(text).not.toContain("GEMINI_API_KEY");
  // Case-study facts are there on every page, so a question from the homepage gets the same answer.
  expect(systemInstruction(undefined)).toContain("row level security policies");
  expect(systemInstruction(undefined).length).toBeLessThan(24_000);
});

test("what the assistant says about the request demo matches the demo", () => {
  const changes: Partial<RequestInput>[] = [{ payload: "empty" }, { payload: "large" }, { token: "missing" }, { token: "expired" }, { traffic: "burst" }, { database: "down" }];
  for (const change of changes) {
    const { status } = simulateRequest({ ...defaultRequest, ...change });
    expect(status).toBeGreaterThanOrEqual(400);
    expect(labTopics.request.facts, JSON.stringify(change)).toContain(String(status));
  }
  for (const model of ["slow", "off"] as const) expect(simulateRequest({ ...defaultRequest, model }).body.source).toBe("fallback");
});

test("the rate limiter counts per visitor and recovers", () => {
  resetRateLimit();
  const now = 1_000_000;
  for (let i = 0; i < 6; i++) expect(consume("a", now + i).allowed).toBe(true);
  const refused = consume("a", now + 10);
  expect(refused.allowed).toBe(false);
  expect(consume("b", now + 10).allowed).toBe(true);
  expect(consume("a", now + 61_000).allowed).toBe(true);
  expect(clientId(new Headers({ "x-forwarded-for": "1.2.3.4, 5.6.7.8" }))).toBe("1.2.3.4");
  resetRateLimit();
});
