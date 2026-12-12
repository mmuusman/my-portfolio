/**
 * Small in-memory sliding-window rate limiter for the chat API.
 *
 * Honest limits: the counters live in the memory of one server instance.
 * On a single Node server this is accurate. On serverless hosting (for
 * example Vercel) each warm instance keeps its own counters, so treat this as
 * best-effort protection that keeps a casual abuser or a runaway script from
 * burning your Gemini quota. For a hard guarantee, add a host-level rule
 * (Vercel Firewall / WAF rate limiting) or a shared store, and set a spending
 * cap on the API key. No external dependency is needed or used here.
 */

type Rule = { name: string; limit: number; windowMs: number };
export type LimitResult = { allowed: true } | { allowed: false; retryAfterSeconds: number; rule: string };

const MAX_TRACKED_KEYS = 5000;
const hits = new Map<string, number[]>();

function intFromEnv(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const value = Number.parseInt(raw, 10);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

/** Limits are read on each call so they can be changed with environment variables. */
function rules(): Rule[] {
  return [
    { name: "per-minute", limit: intFromEnv("CHAT_RATE_LIMIT_PER_MINUTE", 6), windowMs: 60_000 },
    { name: "per-hour", limit: intFromEnv("CHAT_RATE_LIMIT_PER_HOUR", 40), windowMs: 3_600_000 },
  ];
}

function globalRule(): Rule {
  return { name: "global-per-hour", limit: intFromEnv("CHAT_GLOBAL_LIMIT_PER_HOUR", 300), windowMs: 3_600_000 };
}

function prune(now: number) {
  const longest = 3_600_000;
  for (const [key, stamps] of hits) {
    const fresh = stamps.filter((t) => now - t < longest);
    if (fresh.length === 0) hits.delete(key);
    else hits.set(key, fresh);
  }
}

function check(key: string, rule: Rule, now: number): LimitResult {
  const stamps = (hits.get(key) ?? []).filter((t) => now - t < rule.windowMs);
  hits.set(key, stamps);
  if (stamps.length >= rule.limit) {
    const retryAfterSeconds = Math.max(1, Math.ceil((stamps[0] + rule.windowMs - now) / 1000));
    return { allowed: false, retryAfterSeconds, rule: rule.name };
  }
  return { allowed: true };
}

/**
 * Records one request for `clientId` if every limit allows it.
 * A request that is refused is not counted against the client.
 */
export function consume(clientId: string, now = Date.now()): LimitResult {
  if (hits.size > MAX_TRACKED_KEYS) prune(now);

  const g = globalRule();
  const globalCheck = check("__global__", g, now);
  if (!globalCheck.allowed) return globalCheck;

  const perClient = rules().map((rule) => ({ rule, key: `${rule.name}:${clientId}` }));
  for (const { rule, key } of perClient) {
    const result = check(key, rule, now);
    if (!result.allowed) return result;
  }

  hits.get("__global__")!.push(now);
  for (const { key } of perClient) hits.get(key)!.push(now);
  return { allowed: true };
}

/** Best-effort client address from standard proxy headers. */
export function clientId(headers: Headers): string {
  const forwarded = headers.get("x-vercel-forwarded-for") ?? headers.get("x-real-ip") ?? headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  return (first || "unknown").slice(0, 64);
}

/** Test helper: clears all counters. */
export function resetRateLimit() {
  hits.clear();
}
