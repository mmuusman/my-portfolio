"use client";

import { useEffect, useState, type ReactNode } from "react";

/** False until the first page has hydrated. The first page must be visible at once, so only later ones fade in. */
let arrived = false;

export default function Template({ children }: { children: ReactNode }) {
  const [enter] = useState(() => arrived);
  useEffect(() => {
    arrived = true;
  }, []);
  return <div className={enter ? "page-enter" : undefined}>{children}</div>;
}
