"use client";

import { Check, Link2 } from "lucide-react";
import { useState } from "react";
import { shareLink } from "@/lib/share";

/** Shares or copies a link to a page of this site, and says what happened. */
export function ShareButton({ title, path, className = "" }: { title: string; path: string; className?: string }) {
  const [message, setMessage] = useState("");
  return (
    <button
      type="button"
      className={`btn btn-line ${className}`}
      onClick={async () => {
        const result = await shareLink(title, new URL(path, window.location.origin).href);
        setMessage(result === "failed" ? "Could not copy the link" : result === "copied" ? "Link copied" : "");
        window.setTimeout(() => setMessage(""), 2200);
      }}
    >
      {message === "Link copied" ? <Check className="size-4" aria-hidden="true" /> : <Link2 className="size-4" aria-hidden="true" />}
      <span aria-live="polite">{message || "Copy link"}</span>
    </button>
  );
}
