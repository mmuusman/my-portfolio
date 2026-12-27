import type { Metadata } from "next";
import Link from "next/link";
import { Mark } from "@/components/brand/mark";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <main id="main" className="shell grid min-h-[80svh] place-content-center justify-items-center pt-24 text-center">
      <Mark className="size-20" />
      <h1 className="display mt-8 text-[clamp(2.2rem,6vw,4rem)] leading-none">Nothing at this address</h1>
      <p className="mt-5 max-w-md leading-7 text-muted">The page may have moved, or the link may be mistyped.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        <Link href="/" className="btn btn-solid">
          Go to the homepage
        </Link>
        <Link href="/projects" className="btn btn-line">
          Browse projects
        </Link>
      </div>
    </main>
  );
}
