import { NextResponse } from "next/server";
import { profile } from "@/data/profile";
import { studioBySlug } from "@/data/studios";
import { framingVerdict, type FrameVerdict } from "@/lib/frame-policy";

export const runtime = "nodejs";

const KEEP = { good: 600, bad: 60 };
const remembered = new Map<string, { until: number; verdict: FrameVerdict }>();

/** Only asks for the headers of the public home page. The address comes from data/studios.ts, never from the request. */
async function check(url: string): Promise<FrameVerdict> {
  try {
    const response = await fetch(url, { method: "HEAD", cache: "no-store", signal: AbortSignal.timeout(6000) });
    if (!response.ok) return { state: "unreachable", detail: `It answered with an error (${response.status}).` };
    if (new URL(response.url).origin !== new URL(url).origin) return { state: "unreachable", detail: "It now redirects to a different address." };
    return framingVerdict(response.headers, url, profile.siteUrl);
  } catch {
    return { state: "unreachable", detail: "It did not answer in time." };
  }
}

export async function GET(_request: Request, { params }: RouteContext<"/api/frame-check/[slug]">) {
  const { slug } = await params;
  const surface = studioBySlug(slug)?.experiences.map((item) => item.surface).find((item) => item.kind === "site");
  if (!surface) return NextResponse.json({ error: "Nothing to check." }, { status: 404 });

  let entry = remembered.get(slug);
  if (!entry || entry.until < Date.now()) {
    const verdict = await check(surface.url);
    entry = { verdict, until: Date.now() + (verdict.state === "allowed" ? KEEP.good : KEEP.bad) * 1000 };
    remembered.set(slug, entry);
  }
  const seconds = entry.verdict.state === "allowed" ? KEEP.good : KEEP.bad;
  // Hosts with a shared cache answer repeat visitors themselves, so the store is asked rarely.
  return NextResponse.json(entry.verdict, { headers: { "Cache-Control": `public, max-age=30, s-maxage=${seconds}` } });
}
