/**
 * The MMU mark: an M standing inside a U, with the second M echoed below it as a lit core.
 * The same geometry is used in app/icon.svg, the Open Graph images and the
 * GitHub profile artwork.
 */
export const MARK = {
  cradle: "M8 12 V34 A24 22 0 0 0 56 34 V12",
  peak: "M19.5 40 V16.5 L32 30.5 L44.5 16.5 V40",
  core: "M25 37.5 L32 45.5 L39 37.5",
} as const;

export function Mark({ className = "h-8 w-8", title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <path d={MARK.cradle} stroke="currentColor" />
      <path d={MARK.peak} stroke="var(--accent)" />
      <path d={MARK.core} stroke="var(--violet)" />
    </svg>
  );
}
