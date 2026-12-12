/** Thin section divider with a travelling highlight. */
export function SectionDivider() {
  return (
    <div className="relative mx-auto h-px w-full max-w-6xl overflow-hidden px-5 sm:px-8" aria-hidden="true">
      <div className="h-px w-full bg-gradient-to-r from-transparent via-border to-transparent" />
      <span className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-accent to-transparent opacity-70 [animation:divider-pulse_6s_linear_infinite] motion-reduce:hidden" />
    </div>
  );
}
