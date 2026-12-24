"use client";

import { AnimatePresence, motion } from "motion/react";
import { Github, Linkedin, Mail, Menu, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { useScrollControl } from "@/components/providers/smooth-scroll";
import { ThemeToggle } from "@/components/theme-toggle";
import { navLinks, profile } from "@/data/profile";

export function Navbar() {
  const [active, setActive] = useState<string>("");
  const [hovered, setHovered] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { stop, start } = useScrollControl();
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Active section: the section crossing the upper third of the viewport.
  useEffect(() => {
    const ids = navLinks.map((l) => l.id);
    const update = () => {
      setScrolled(window.scrollY > 24);
      const line = window.innerHeight * 0.35;
      let current = "";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= line && rect.bottom > line) current = id;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    start();
    toggleRef.current?.focus({ preventScroll: true });
  }, [start]);

  // Menu: scroll lock, Escape, focus trap
  useEffect(() => {
    if (!open) return;
    stop();
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    const menu = menuRef.current;
    menu?.querySelector<HTMLElement>("a, button")?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        return;
      }
      if (event.key !== "Tab" || !menu) return;
      const focusables = [...menu.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"), toggleRef.current].filter(Boolean) as HTMLElement[];
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      root.style.overflow = previous;
    };
  }, [open, stop, close]);

  // Close the menu if the viewport grows past the mobile breakpoint
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = () => {
      if (mq.matches) {
        setOpen(false);
        start();
      }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [start]);

  const highlighted = hovered ?? active;

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-[70] flex justify-center px-3 pt-3 sm:px-5 sm:pt-4">
        <nav
          aria-label="Primary"
          className={`flex w-full max-w-5xl items-center justify-between gap-2 rounded-full border py-2 pl-3 pr-2 transition-[background-color,border-color,box-shadow] duration-500 sm:pl-4 ${
            scrolled || open
              ? "border-border bg-[var(--nav-scrolled)] shadow-[var(--nav-shadow)] backdrop-blur-xl"
              : "border-transparent bg-transparent"
          }`}
        >
          <a href="#top" className="flex items-center gap-2.5 rounded-full py-1 pr-3" onClick={() => open && close()}>
            <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-surface ring-1 ring-accent/40 shadow-[0_0_20px_-4px_rgba(34,211,238,0.45)]">
              <Image
                src="/profile.jpg"
                alt={profile.name}
                fill
                sizes="36px"
                priority
                className="scale-[1.08] rounded-full object-cover"
              />
            </span>
            <span className="whitespace-nowrap text-sm font-semibold tracking-tight max-lg:sr-only">{profile.name}</span>
          </a>

          <ul className="hidden items-center md:flex" onMouseLeave={() => setHovered(null)}>
            {navLinks.map((link) => (
              <li key={link.id} className="relative">
                <a
                  href={link.href}
                  aria-current={active === link.id ? "true" : undefined}
                  onMouseEnter={() => setHovered(link.id)}
                  onFocus={() => setHovered(link.id)}
                  onBlur={() => setHovered(null)}
                  className={`relative z-10 block rounded-full px-4 py-2 text-sm transition-colors ${highlighted === link.id ? "text-foreground" : "text-muted"}`}
                >
                  {link.label}
                </a>
                {highlighted === link.id ? (
                  <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full border border-[var(--subtle-border)] bg-[var(--subtle-hover)]" transition={{ type: "spring", stiffness: 420, damping: 34 }} aria-hidden="true" />
                ) : null}
                {active === link.id ? <span className="absolute bottom-0.5 left-1/2 h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-accent shadow-[0_0_8px_2px_rgba(34,211,238,0.8)]" aria-hidden="true" /> : null}
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1.5">
            <a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub (opens in a new tab)" className="hidden h-10 w-10 place-items-center rounded-full text-muted transition-colors hover:bg-[var(--subtle-hover)] hover:text-accent md:grid">
              <Github className="h-[18px] w-[18px]" aria-hidden="true" />
            </a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn (opens in a new tab)" className="hidden h-10 w-10 place-items-center rounded-full text-muted transition-colors hover:bg-[var(--subtle-hover)] hover:text-accent md:grid">
              <Linkedin className="h-[18px] w-[18px]" aria-hidden="true" />
            </a>
            <ThemeToggle />
            <a href="#contact" className="btn-primary ml-0.5 !hidden !min-h-10 !px-4 !text-[13px] md:!inline-flex">Hire me</a>
            <button
              ref={toggleRef}
              type="button"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => (open ? close() : setOpen(true))}
              className="relative z-[60] grid h-11 w-11 place-items-center rounded-full border border-border bg-[var(--subtle-bg)] text-foreground md:hidden"
            >
              {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            ref={menuRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            data-lenis-prevent
            initial={{ clipPath: "circle(0% at calc(100% - 2.2rem) 2.2rem)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 2.2rem) 2.2rem)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 2.2rem) 2.2rem)" }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[65] flex flex-col overflow-y-auto bg-[var(--menu-bg)] px-6 pb-8 pt-28 md:hidden"
          >
            <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
            <ul className="relative space-y-1">
              {navLinks.map((link, i) => (
                <motion.li key={link.id} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.25 + i * 0.07, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
                  <a
                    href={link.href}
                    onClick={() => {
                      setOpen(false);
                      start();
                    }}
                    aria-current={active === link.id ? "true" : undefined}
                    className="flex items-baseline gap-4 border-b border-border py-4 text-4xl font-semibold tracking-tight"
                  >
                    <span className="font-mono text-xs text-accent">0{i + 1}</span>
                    <span className={active === link.id ? "serif text-gradient" : ""}>{link.label}</span>
                  </a>
                </motion.li>
              ))}
            </ul>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="relative mt-auto flex flex-wrap items-center gap-3 pt-10">
              <a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub (opens in a new tab)" className="btn-ghost !min-h-12 !w-12 !px-0">
                <Github className="h-5 w-5" aria-hidden="true" />
              </a>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn (opens in a new tab)" className="btn-ghost !min-h-12 !w-12 !px-0">
                <Linkedin className="h-5 w-5" aria-hidden="true" />
              </a>
              <a href={`mailto:${profile.email}`} className="btn-ghost">
                <Mail className="h-4 w-4" aria-hidden="true" /> {profile.email}
              </a>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
