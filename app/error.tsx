"use client";

import Link from "next/link";

export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <main id="main" className="shell grid min-h-[80svh] place-content-center justify-items-center pt-24 text-center">
      <h1 className="display text-[clamp(2.2rem,6vw,4rem)] leading-none">This page stopped working</h1>
      <p className="mt-5 max-w-md leading-7 text-muted">Trying again usually fixes it. If it does not, the rest of the site should still work.</p>
      {error.digest ? <p className="mt-3 font-mono text-[13px] text-muted">Reference {error.digest}</p> : null}
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        <button type="button" className="btn btn-solid" onClick={() => retry()}>
          Try again
        </button>
        <Link href="/" className="btn btn-line">
          Go to the homepage
        </Link>
      </div>
    </main>
  );
}
