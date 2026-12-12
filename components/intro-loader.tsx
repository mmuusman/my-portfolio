/** Short, pure-CSS intro. It never blocks input and is hidden for reduced motion. */
export function IntroLoader() {
  return (
    <div className="intro" aria-hidden="true">
      <div>
        <svg width="76" height="76" viewBox="0 0 64 64" fill="none" stroke="url(#ig)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          <defs>
            <linearGradient id="ig" x1="0" y1="0" x2="64" y2="64">
              <stop stopColor="#5eead4" />
              <stop offset="1" stopColor="#60a5fa" />
            </linearGradient>
          </defs>
          <path d="M8 46V18l12 16 12-16v28" />
          <path d="M38 18v18a8 8 0 0 0 16 0V18" />
        </svg>
        <span className="intro-bar" />
      </div>
    </div>
  );
}
