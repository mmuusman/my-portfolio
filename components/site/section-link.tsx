"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, ReactNode } from "react";

type Props = Omit<ComponentProps<"a">, "href" | "id"> & { id: string; children: ReactNode };

/** Links to a homepage section: a smooth in-page jump on the homepage, a normal navigation elsewhere. */
export function SectionLink({ id, children, ...props }: Props) {
  const onHome = usePathname() === "/";
  return onHome ? (
    <a href={`#${id}`} {...props}>
      {children}
    </a>
  ) : (
    <Link href={`/#${id}`} {...props}>
      {children}
    </Link>
  );
}
