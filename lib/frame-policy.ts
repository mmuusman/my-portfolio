/**
 * Decides from a page's response headers whether a browser would show it in a
 * frame on another site. An iframe's load event cannot answer that: it also
 * fires for the error page a browser shows after refusing.
 */
export type FrameVerdict = { state: "allowed" | "blocked" | "unreachable"; detail: string };

function sourceMatches(source: string, embedder: URL, page: URL) {
  if (source === "*") return true;
  if (source === "'self'") return embedder.origin === page.origin;
  if (/^[a-z][a-z0-9+.-]*:$/i.test(source)) return source.toLowerCase() === embedder.protocol;
  const parts = /^(?:([a-z][a-z0-9+.-]*):\/\/)?(\*\.)?([^:/]+)(?::(\d+|\*))?/i.exec(source);
  if (!parts) return false;
  const [, scheme, wild, host, port] = parts;
  if (scheme && `${scheme.toLowerCase()}:` !== embedder.protocol) return false;
  const name = host.toLowerCase();
  if (wild ? !embedder.hostname.endsWith(`.${name}`) : embedder.hostname !== name) return false;
  return !port || port === "*" || port === embedder.port || (!embedder.port && port === (embedder.protocol === "https:" ? "443" : "80"));
}

/** `frame-ancestors` wins over X-Frame-Options, and every policy that is sent has to agree. */
export function framingVerdict(headers: Headers, pageUrl: string, embedderUrl: string): FrameVerdict {
  const page = new URL(pageUrl);
  const embedder = new URL(embedderUrl);
  const ancestors = (headers.get("content-security-policy") ?? "")
    .split(",")
    .map((policy) => policy.split(";").map((directive) => directive.trim()).find((directive) => /^frame-ancestors(\s|$)/i.test(directive)))
    .filter((directive) => directive !== undefined)
    .map((directive) => directive.split(/\s+/).slice(1));
  if (ancestors.length) {
    const agreed = ancestors.every((sources) => sources.some((source) => sourceMatches(source, embedder, page)));
    return agreed ? { state: "allowed", detail: "Its security policy allows this site to frame it." } : { state: "blocked", detail: "Its security policy (frame-ancestors) does not allow this site to frame it." };
  }
  const options = new Set((headers.get("x-frame-options") ?? "").split(",").map((value) => value.trim().toUpperCase()).filter(Boolean));
  if (options.has("DENY") || (options.has("SAMEORIGIN") && page.origin !== embedder.origin)) return { state: "blocked", detail: "It sends X-Frame-Options, which stops other sites from framing it." };
  return { state: "allowed", detail: "It sends no framing restriction." };
}
