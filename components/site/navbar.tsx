"use client";

import { Github, Linkedin, Mail, Menu, Search, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Mark } from "@/components/brand/mark";
import { SettingsMenu } from "@/components/site/settings-menu";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { Dialog } from "@/components/ui/dialog";
import { navLinks, profile } from "@/data/profile";
import { scrollToTop } from "@/lib/settings";
import { openPalette } from "@/lib/ui-store";
import { useActiveSection } from "@/lib/use-active-section";

const subscribeScroll = (notify: () => void) => {
  window.addEventListener("scroll", notify, { passive: true });
  return () => window.removeEventListener("scroll", notify);
};

export function Navbar() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const section = useActiveSection();
  const scrolled = useSyncExternalStore(subscribeScroll, () => window.scrollY > 24, () => false);
  const [open, setOpen] = useState(false);

  // The menu only exists below the desktop breakpoint, so it closes when the window grows past it.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    const close = () => wide.matches && setOpen(false);
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  const current = (link: (typeof navLinks)[number]) => (onHome ? section === link.id || (link.id === "about" && section === "architecture") : link.page !== "/#skills" && pathname.startsWith(link.page));

  const item = (link: (typeof navLinks)[number], className: string, onClick?: () => void) => {
    const props = { className, onClick, "aria-current": current(link) ? (onHome ? ("true" as const) : ("page" as const)) : undefined, children: link.label };
    return onHome ? <a href={`#${link.id}`} {...props} /> : <Link href={link.page} {...props} />;
  };

  return (
    <header className={`no-print fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${scrolled ? "border-line bg-(--veil) backdrop-blur-md" : "border-transparent"}`}>
      <nav aria-label="Primary" className="shell flex h-16 items-center gap-3">
        <Link href="/" className="flex min-h-11 items-center gap-3 pr-2" aria-label={`${profile.name}, home`} onClick={() => onHome && scrollToTop()}>
          <Mark className="size-8" />
          <span className="title hidden whitespace-nowrap text-[15px] xl:block">{profile.name}</span>
        </Link>

        <ul className="mx-auto hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => (
            <li key={link.id}>{item(link, "nav-link")}</li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <Link href="/profile" className="btn btn-line btn-small btn-icon overflow-hidden aria-[current]:border-accent! max-sm:hidden" aria-label="3D profile" title="3D profile" aria-current={pathname === "/profile" ? "page" : undefined}>
            <Image src="/profile.jpg" alt="" width={40} height={40} className="size-full object-cover" />
          </Link>
          <button type="button" onClick={openPalette} className="btn btn-line btn-small max-sm:btn-icon" aria-keyshortcuts="Control+K Meta+K">
            <Search className="size-4" aria-hidden="true" />
            <span className="text-muted max-sm:sr-only">Search</span>
            <span className="sr-only">and commands</span>
            <kbd aria-hidden="true" className="hidden rounded border border-line px-1.5 font-sans text-xs text-muted md:block">Ctrl K</kbd>
          </button>
          <SettingsMenu />
          <ThemeToggle className="max-sm:hidden" />
          <button type="button" className="btn btn-line btn-small btn-icon lg:hidden" aria-haspopup="dialog" aria-expanded={open} aria-label="Open menu" onClick={() => setOpen(true)}>
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </div>
      </nav>

      <Dialog open={open} onClose={() => setOpen(false)} label="Site menu" bare className="m-0 h-dvh w-dvw">
        <div className="flex h-full flex-col overflow-y-auto bg-background px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-10">
          <div className="flex h-16 shrink-0 items-center justify-between">
            <Mark className="size-8" />
            <div className="flex gap-2">
              <ThemeToggle />
              <button type="button" className="btn btn-line btn-small btn-icon" aria-label="Close menu" onClick={() => setOpen(false)}>
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
          </div>
          <ul className="my-auto py-8">
            {navLinks.map((link, i) => (
              <li key={link.id} className="rise" style={{ "--d": i * 45 } as React.CSSProperties}>
                {item(link, "display block py-2.5 text-[clamp(2.2rem,11vw,3.6rem)] aria-[current]:text-accent", () => setOpen(false))}
              </li>
            ))}
            <li className="rise" style={{ "--d": navLinks.length * 45 } as React.CSSProperties}>
              <Link href="/profile" aria-current={pathname === "/profile" ? "page" : undefined} className="display block py-2.5 text-[clamp(2.2rem,11vw,3.6rem)] text-accent" onClick={() => setOpen(false)}>
                3D profile
              </Link>
            </li>
          </ul>
          <div className="flex flex-wrap gap-2">
            <a href={profile.github} target="_blank" rel="noopener noreferrer" className="btn btn-line btn-icon" aria-label="GitHub (opens in a new tab)">
              <Github className="size-5" aria-hidden="true" />
            </a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-line btn-icon" aria-label="LinkedIn (opens in a new tab)">
              <Linkedin className="size-5" aria-hidden="true" />
            </a>
            <a href={`mailto:${profile.email}`} className="btn btn-line min-w-0">
              <Mail className="size-4 shrink-0" aria-hidden="true" /> Email me
            </a>
          </div>
        </div>
      </Dialog>
    </header>
  );
}
