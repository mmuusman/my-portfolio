import { createStore } from "@/lib/store";

export type Theme = "light" | "dark";
const KEY = "color-scheme";

export const theme = createStore<{ value: Theme | null }>({ value: null });

const systemTheme = (): Theme => (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
const isTheme = (value: unknown): value is Theme => value === "light" || value === "dark";

function apply(stored: Theme | null) {
  const root = document.documentElement;
  if (stored) root.dataset.theme = stored;
  else delete root.dataset.theme;
  document.querySelector('meta[name="color-scheme"]')?.setAttribute("content", stored ?? "light dark");
  theme.set({ value: stored ?? systemTheme() });
}

/** Follows the system until the visitor picks a theme, and syncs between tabs. */
export function watchTheme() {
  const current = document.documentElement.dataset.theme;
  apply(isTheme(current) ? current : null);
  const query = window.matchMedia("(prefers-color-scheme: dark)");
  const onSystem = () => {
    if (!document.documentElement.dataset.theme) theme.set({ value: systemTheme() });
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY) apply(isTheme(event.newValue) ? event.newValue : null);
  };
  query.addEventListener("change", onSystem);
  window.addEventListener("storage", onStorage);
  return () => {
    query.removeEventListener("change", onSystem);
    window.removeEventListener("storage", onStorage);
  };
}

export function toggleTheme() {
  const target: Theme = (theme.get().value ?? systemTheme()) === "dark" ? "light" : "dark";
  // Choosing the system's own theme clears the override, so the site follows it again.
  const stored = target === systemTheme() ? null : target;
  try {
    if (stored) localStorage.setItem(KEY, stored);
    else localStorage.removeItem(KEY);
  } catch {
    /* the choice still applies to this visit */
  }
  apply(stored);
}
