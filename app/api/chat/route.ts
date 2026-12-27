import { NextResponse } from "next/server";
import { LIMITS, type ChatAnswer, type ChatErrorCode, type ChatFailure } from "@/lib/ai/contract";
import { askGemini } from "@/lib/ai/gemini";
import { answerLocally } from "@/lib/ai/local-index";
import { parseChatRequest } from "@/lib/ai/validate";
import { clientId, consume } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 25;

const NO_STORE = { "Cache-Control": "no-store" };

const answer = (body: ChatAnswer) => NextResponse.json(body, { headers: NO_STORE });
const fail = (status: number, code: ChatErrorCode, message: string, retryAfter?: number) =>
  NextResponse.json<ChatFailure>({ error: { code, message, ...(retryAfter ? { retryAfter } : {}) } }, { status, headers: { ...NO_STORE, ...(retryAfter ? { "Retry-After": String(retryAfter) } : {}) } });

/** Browsers send Origin on every cross-site POST. Refuse any that is not this site. */
function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true; // Not a browser. Rate limits still apply.
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return Boolean(host) && new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Reads the body but gives up as soon as it passes the limit, whatever Content-Length claimed. */
async function readBody(request: Request, limit: number): Promise<string | null> {
  if (Number(request.headers.get("content-length") ?? 0) > limit) return null;
  const reader = request.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
}

export async function POST(request: Request) {
  try {
    if (!isSameOrigin(request)) return fail(403, "forbidden", "This request is not allowed.");
    if (!(request.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) return fail(415, "invalid", "This request is not supported.");
    const raw = await readBody(request, LIMITS.bodyBytes);
    if (raw === null) return fail(413, "too_large", "That is too long. Please ask a shorter question.");
    const parsed = parseChatRequest(raw);
    if ("problem" in parsed) return fail(400, "invalid", parsed.problem);

    // Counted before any paid call.
    const limit = consume(clientId(request.headers));
    if (!limit.allowed) return fail(429, "rate_limited", "You have asked a lot of questions in a short time.", limit.retryAfterSeconds);

    const question = parsed.messages.at(-1)!.text;
    return answer((await askGemini(parsed)) ?? answerLocally(question, parsed.context));
  } catch {
    return fail(500, "server", "Something went wrong here. Please try again.");
  }
}
