"use client";

import { Moon, Sun } from "lucide-react";
import { theme, toggleTheme } from "@/lib/theme";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { value } = theme.useStore();
  const label = value === null ? "Switch colour theme" : value === "dark" ? "Switch to light theme" : "Switch to dark theme";
  return (
    <button type="button" onClick={toggleTheme} aria-label={label} title={label} className={`btn btn-line btn-small btn-icon ${className}`}>
      {/* CSS picks the icon, so it is right before JavaScript runs. */}
      <Sun className="hidden size-[18px] dark:block" aria-hidden="true" />
      <Moon className="size-[18px] dark:hidden" aria-hidden="true" />
    </button>
  );
}
