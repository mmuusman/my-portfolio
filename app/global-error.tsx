"use client";

/** Shown only if the root layout itself fails, so it cannot rely on the site's styles or components. */
export default function GlobalError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#07090f", color: "#eef2fb", fontFamily: "system-ui, sans-serif" }}>
        <title>Something went wrong</title>
        <main style={{ maxWidth: 420, padding: 24 }}>
          <h1 style={{ fontSize: 28 }}>Something went wrong</h1>
          <p style={{ lineHeight: 1.6 }}>The page could not be loaded. Trying again usually fixes it.</p>
          <button type="button" onClick={retry} style={{ font: "inherit", padding: "12px 20px", borderRadius: 10, border: 0, background: "#4fe3ff", color: "#07090f", cursor: "pointer" }}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
