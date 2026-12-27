import type { ReactNode } from "react";

/** Opening of every page except the homepage. */
export function PageHeader({ title, children, actions }: { title: ReactNode; children?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-7">
      <div className="max-w-3xl">
        <h1 className="display text-[clamp(2.5rem,6.4vw,4.8rem)] leading-[0.98]">{title}</h1>
        {children ? <p className="prose-body mt-6 text-base sm:text-lg">{children}</p> : null}
      </div>
      {actions ? <div className="no-print flex flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}

/** Space under the fixed navigation bar, shared by all pages. */
export const pageShell = "shell pb-24 pt-32 sm:pb-32 sm:pt-40";
