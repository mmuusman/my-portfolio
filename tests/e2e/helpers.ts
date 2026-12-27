import { expect, test as base, type Page } from "@playwright/test";

/** Every test fails if the page logs an error, throws, or reports a hydration mismatch. */
export const test = base.extend<{ problems: string[] }>({
  problems: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error") problems.push(message.text());
      });
      page.on("pageerror", (error) => problems.push(String(error)));
      await use(problems);
      expect(problems, "browser console errors").toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

/** Tests never contact the real store. This page stands in for it. */
export const STORE_TEXT = "Stand-in for the live store";

type Options = { quality?: string; reduceMotion?: boolean; theme?: "light" | "dark"; intro?: boolean };

/** Skips the entrance, sets saved preferences before the page loads, and keeps every outside site out of the test. */
export async function prepare(page: Page, { quality = "lite", reduceMotion = false, theme, intro = false }: Options = {}) {
  await page.route("https://rovado.vercel.app/**", (route) => route.fulfill({ contentType: "text/html", body: `<!doctype html><title>Store</title><p>${STORE_TEXT}</p>` }));
  await page.route("**/api/frame-check/rovado", (route) => route.fulfill({ json: { state: "allowed", detail: "" } }));
  await page.addInitScript(
    ([quality, reduceMotion, theme, intro]) => {
      if (window !== window.top) return; // Sandboxed previews have no storage.
      if (!localStorage.getItem("mmu-settings")) localStorage.setItem("mmu-settings", JSON.stringify({ quality, reduceMotion }));
      if (theme && !localStorage.getItem("color-scheme")) localStorage.setItem("color-scheme", String(theme));
      if (!intro) sessionStorage.setItem("mmu-intro", "1");
    },
    [quality, reduceMotion, theme ?? "", intro] as const,
  );
}

export const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
