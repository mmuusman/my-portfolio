"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

const STORAGE_KEY = "color-scheme";

function getSystemScheme(): "light" | "dark" {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getEffectiveScheme(): "light" | "dark" {
  const attr = document.documentElement.dataset.theme;
  if (attr === "light" || attr === "dark") return attr;
  return getSystemScheme();
}

function applyScheme(stored: "light" | "dark" | null) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (stored === "light" || stored === "dark") {
    meta?.setAttribute("content", stored);
    document.documentElement.dataset.theme = stored;
  } else {
    meta?.setAttribute("content", "light dark");
    delete document.documentElement.dataset.theme;
  }
}

/**
 * Accessible two-state theme toggle (Light / Dark) that respects the system
 * default, persists explicit overrides in localStorage, and syncs across tabs.
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const [scheme, setScheme] = useState<"light" | "dark" | null>(null);

  useEffect(() => {
    const sync = () => setScheme(getEffectiveScheme());
    sync();

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onMediaChange = () => {
      if (!document.documentElement.dataset.theme) sync();
    };
    mq.addEventListener("change", onMediaChange);

    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      const value = event.newValue === "light" || event.newValue === "dark" ? event.newValue : null;
      applyScheme(value);
      sync();
    };
    window.addEventListener("storage", onStorage);

    return () => {
      mq.removeEventListener("change", onMediaChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const toggle = () => {
    const current = getEffectiveScheme();
    const target: "light" | "dark" = current === "dark" ? "light" : "dark";
    const system = getSystemScheme();

    try {
      if (target === system) {
        localStorage.removeItem(STORAGE_KEY);
        applyScheme(null);
      } else {
        localStorage.setItem(STORAGE_KEY, target);
        applyScheme(target);
      }
    } catch {
      applyScheme(target);
    }

    setScheme(target);
  };

  const isDark = scheme !== "light";
  const label = scheme === null ? "Toggle color theme" : isDark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={`grid h-10 w-10 place-items-center rounded-full border border-border bg-[var(--subtle-bg)] text-muted transition-colors hover:border-accent/50 hover:bg-[var(--subtle-hover)] hover:text-accent-strong ${className}`}
    >
      {scheme === null ? (
        <span className="h-4 w-4 rounded-full bg-current opacity-20" aria-hidden="true" />
      ) : isDark ? (
        <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
      ) : (
        <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
      )}
    </button>
  );
}
