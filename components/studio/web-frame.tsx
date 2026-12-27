"use client";

import { ExternalLink, Loader2, RotateCw, Unplug } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import type { FrameVerdict } from "@/lib/frame-policy";

/**
 * checking: asking whether the page can be framed at all.
 * loading:  the frame is on the page and has not finished loading.
 * running:  the page loaded, and framing it was allowed.
 * unsure:   the page loaded, but the check itself could not be made.
 */
export type FrameStatus = "checking" | "loading" | "slow" | "running" | "unsure" | "blocked" | "unreachable";
export const isDown = (status: FrameStatus) => status === "blocked" || status === "unreachable";

const SLOW_AFTER = 12_000;

type Props = {
  url: string;
  title: string;
  /** Set for another site: its framing rules are read on the server first, because an iframe cannot report a refusal. */
  checkSlug?: string;
  status: FrameStatus;
  onStatus: (status: FrameStatus) => void;
  onRetry: () => void;
  frame?: Ref<HTMLIFrameElement>;
  /** Offered when the page cannot run here. */
  instead?: ReactNode;
};

async function verdictFor(url: string, checkSlug: string | undefined, signal: AbortSignal): Promise<FrameVerdict | null> {
  if (checkSlug) {
    const response = await fetch(`/api/frame-check/${checkSlug}`, { signal });
    return response.ok ? ((await response.json()) as FrameVerdict) : null;
  }
  const response = await fetch(url, { method: "HEAD", signal });
  return response.ok ? { state: "allowed", detail: "" } : { state: "unreachable", detail: `The demo's files answered with an error (${response.status}).` };
}

/**
 * Runs a page in a sandboxed frame. Mount it with a new key to start over.
 * No frame is created until the page is known to allow it, and the visitor
 * always has another way in when it does not work.
 */
export function WebFrame({ url, title, checkSlug, status, onStatus, onRetry, frame, instead }: Props) {
  const [detail, setDetail] = useState("");
  const [sure, setSure] = useState(true);
  const report = useRef(onStatus);
  useEffect(() => {
    report.current = onStatus;
  }, [onStatus]);

  useEffect(() => {
    const stop = new AbortController();
    verdictFor(url, checkSlug, stop.signal)
      .catch(() => null)
      .then((verdict) => {
        if (stop.signal.aborted) return;
        if (!verdict) {
          // Our own check failed, for example offline. The frame may still work, but nothing is promised.
          setSure(false);
          return report.current("loading");
        }
        setDetail(verdict.detail);
        report.current(verdict.state === "allowed" ? "loading" : verdict.state);
      });
    return () => stop.abort();
  }, [url, checkSlug]);

  useEffect(() => {
    if (status !== "loading") return;
    const timer = window.setTimeout(() => report.current("slow"), SLOW_AFTER);
    return () => window.clearTimeout(timer);
  }, [status]);

  if (isDown(status)) {
    return (
      <div className="grid h-full place-content-center justify-items-center gap-4 bg-surface p-8 text-center" role="alert">
        <Unplug className="size-8 text-bad" aria-hidden="true" />
        <p className="title text-xl">{status === "blocked" ? "This site does not allow itself to be shown here" : "This cannot be reached right now"}</p>
        <p className="max-w-md leading-7 text-muted">
          {detail} {status === "blocked" ? "That is its choice, so it is respected here." : ""}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {instead}
          <button type="button" className="btn btn-line" onClick={onRetry}>
            <RotateCw className="size-4" aria-hidden="true" /> Try again
          </button>
          <a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-line">
            <ExternalLink className="size-4" aria-hidden="true" /> Open it in a new tab
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full bg-surface">
      {status === "checking" ? null : (
        <iframe
          ref={frame}
          src={url}
          title={title}
          onLoad={() => onStatus(sure ? "running" : "unsure")}
          // Neither can move this page elsewhere. The local copy also gets no access to this site's storage or data.
          sandbox={checkSlug ? "allow-scripts allow-same-origin allow-forms" : "allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"}
          allow="camera 'none'; microphone 'none'; geolocation 'none'; payment 'none'"
          referrerPolicy="no-referrer"
          className="block h-full w-full border-0 bg-white"
          data-lenis-prevent
        />
      )}
      {status === "checking" || status === "loading" ? (
        <div className="absolute inset-0 grid place-content-center justify-items-center gap-3 bg-surface p-6 text-center text-lg text-muted">
          <Loader2 className="size-8 animate-spin text-accent" aria-hidden="true" />
          {status === "checking" ? "Checking that it can run here…" : "Loading…"}
        </div>
      ) : null}
    </div>
  );
}
