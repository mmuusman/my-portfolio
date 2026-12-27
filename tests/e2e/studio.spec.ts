import { projects } from "@/data/projects";
import { studios } from "@/data/studios";
import { expect, prepare, STORE_TEXT, test } from "./helpers";

const status = (page: import("@playwright/test").Page) => page.locator("[data-studio] [role=status]").last();

test.describe("project studios", () => {
  for (const { slug, experiences } of studios) {
    test(`${slug}: every demo opens with the right label`, async ({ page }) => {
      await prepare(page);
      for (const item of experiences) {
        await page.goto(`/projects/${slug}/studio${item === experiences[0] ? "" : `#${item.id}`}`);
        await expect(page.locator(`[data-studio="${item.id}"]`)).toBeVisible();
        const label = { live: "Live embedded", local: "Local interactive demo", guided: "Guided simulation" }[item.state];
        await expect(page.getByRole("main").getByText(label, { exact: true }).first()).toBeVisible();
        await expect(page.getByText(item.tryThis[0])).toBeVisible();
      }
      await expect(page.locator("[data-studio] img[src*='projects/']")).toHaveCount(0);
      await page.getByRole("link", { name: "Back to the project" }).click();
      await expect(page).toHaveURL(new RegExp(`/projects/${slug}$`));
    });
  }

  test("each project reaches its studio from the list, its page and the quick view, in the same tab", async ({ page, context }) => {
    await prepare(page);
    await page.goto("/projects");
    for (const { title } of projects) await expect(page.getByRole("link", { name: `Enter the studio for ${title}` })).toBeVisible();
    await page.getByRole("link", { name: "Enter the studio for AI Labs in Python" }).click();
    await expect(page).toHaveURL(/\/ai-labs-python\/studio$/);
    await page.goto("/projects/frontend-portfolio");
    await page.getByRole("link", { name: /^Enter the studio/ }).click();
    await expect(page).toHaveURL(/\/frontend-portfolio\/studio$/);
    await page.goto("/#projects");
    await page.getByRole("button", { name: "Open project" }).click();
    await page.getByRole("dialog").getByRole("link", { name: /^Enter the studio/ }).click();
    await expect(page).toHaveURL(/\/rovado\/studio$/);
    expect(context.pages()).toHaveLength(1);
  });

  test("devices change the size the page sees", async ({ page }) => {
    await prepare(page);
    await page.goto("/projects/frontend-portfolio/studio");
    const inside = page.frameLocator("iframe");
    await expect(inside.getByText("About Me").first()).toBeVisible();
    for (const [name, width] of [["Tablet", 820], ["Mobile", 390], ["Laptop", 1280], ["Desktop", 1440]] as const) {
      await page.getByRole("button", { name, exact: true }).click();
      await expect(page.getByRole("button", { name, exact: true })).toHaveAttribute("aria-pressed", "true");
      await expect.poll(() => inside.locator("html").evaluate(() => window.innerWidth)).toBe(width);
    }
  });

  test("the frontend page is the real thing: it scrolls, navigates, answers its form and reloads", async ({ page }) => {
    await prepare(page);
    await page.goto("/projects/frontend-portfolio/studio");
    const inside = page.frameLocator("iframe");
    await expect(status(page)).toHaveText("Running from files on this site.");
    await expect(page.locator("iframe")).toHaveAttribute("sandbox", /^(?!.*(allow-same-origin|allow-top-navigation))/);
    const top = () => inside.locator("html").evaluate(() => window.scrollY);
    await page.getByRole("button", { name: "Contact", exact: true }).click();
    await expect.poll(top).toBeGreaterThan(200);
    await page.getByRole("button", { name: "Reload the demo" }).click();
    await expect(status(page)).toHaveText("Running from files on this site.");
    await expect.poll(top).toBe(0);
    await inside.getByRole("link", { name: "About" }).first().click();
    await expect.poll(top).toBeGreaterThan(50);
  });

  test("full screen keeps the demo running, holds focus and leaves with Escape", async ({ page }) => {
    await prepare(page);
    await page.goto("/projects/rovado/studio#guided");
    await page.getByRole("button", { name: "Add Sample Phone Compact to the cart" }).click();
    await page.getByRole("button", { name: "Full screen" }).click();
    await expect(page.getByRole("button", { name: "Exit full screen" })).toBeVisible();
    await expect(page.locator("header").first()).toHaveJSProperty("inert", true);
    await expect(page.getByRole("button", { name: /1 in the cart|Cart.*1/ })).toBeVisible();
    // The browser leaves its own full screen on Escape without telling the page about the key.
    await page.evaluate(() => (document.fullscreenElement ? document.exitFullscreen() : undefined));
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Full screen" })).toBeVisible();
    await expect(page.locator("header").first()).toHaveJSProperty("inert", false);
  });
});

for (const [name, width, height] of [["desktop", 1280, 800], ["phone", 390, 844]] as const) {
  test(`nothing jumps while a studio loads, ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await prepare(page);
    await page.addInitScript(() => {
      const seen = window as unknown as { moved: number };
      seen.moved = 0;
      new PerformanceObserver((list) => list.getEntries().forEach((entry) => (seen.moved += (entry as unknown as { value: number }).value))).observe({ type: "layout-shift", buffered: true });
    });
    for (const { slug, experiences } of studios) {
      await page.goto(`/projects/${slug}/studio`);
      await expect(page.locator(`[data-studio="${experiences[0].id}"]`)).toBeVisible();
      await expect(page.locator("[data-loading]")).toHaveCount(0);
      await page.waitForTimeout(600);
      expect(await page.evaluate(() => (window as unknown as { moved: number }).moved), slug).toBeLessThan(0.1);
    }
  });
}

test.describe("live frame", () => {
  test("loads the store only after its rules were checked, without power over this page", async ({ page }) => {
    await prepare(page);
    let asked = false;
    await page.route("**/api/frame-check/rovado", async (route) => {
      await expect(page.locator("[data-studio] iframe")).toHaveCount(0);
      asked = true;
      await route.fulfill({ json: { state: "allowed", detail: "" } });
    });
    await page.goto("/projects/rovado/studio");
    await expect(page.frameLocator("[data-studio] iframe").getByText(STORE_TEXT)).toBeVisible();
    expect(asked).toBe(true);
    await expect(page.locator("[data-studio] iframe")).toHaveAttribute("sandbox", /^(?!.*(allow-top-navigation|allow-popups))/);
    await expect(status(page)).toContainText("Loaded from rovado.vercel.app");
  });

  for (const [state, title] of [["blocked", "does not allow itself to be shown here"], ["unreachable", "cannot be reached right now"]] as const) {
    test(`${state}: no frame is made, and the guided storefront is offered`, async ({ page }) => {
      await prepare(page);
      await page.route("**/api/frame-check/rovado", (route) => route.fulfill({ json: { state, detail: "Reason from the check." } }));
      await page.goto("/projects/rovado/studio");
      await expect(page.locator("[data-studio]").getByRole("alert")).toContainText(title);
      await expect(page.locator("[data-studio] iframe")).toHaveCount(0);
      await expect(page.getByText("Preview unavailable", { exact: true })).toBeVisible();
      await page.getByRole("button", { name: "Open the guided storefront" }).click();
      await expect(page.getByRole("button", { name: "Add Sample Phone Compact to the cart" })).toBeVisible();
      await expect(page.getByText("Guided simulation", { exact: true })).toBeVisible();
    });
  }

  test("a loaded frame is not called running when its rules could not be checked", async ({ page, problems }) => {
    await prepare(page);
    await page.route("**/api/frame-check/rovado", (route) => route.fulfill({ status: 500, body: "" }));
    await page.goto("/projects/rovado/studio");
    await expect(status(page)).toContainText("its framing rules could not be checked");
    problems.length = 0; // The browser logs the failed check.
  });

  test("a site that never answers is reported as slow, with another way in", async ({ page }) => {
    await prepare(page);
    await page.clock.install();
    await page.route("https://rovado.vercel.app/**", () => {});
    await page.goto("/projects/rovado/studio");
    await expect(page.locator("[data-studio] iframe")).toHaveCount(1);
    await expect(status(page)).toHaveText("Loading…");
    await page.clock.runFor(13_000);
    await expect(status(page)).toContainText("slow to answer");
    await expect(page.getByRole("button", { name: "Use the guided storefront" })).toBeVisible();
  });

  test("the check only answers for studios with an outside site", async ({ request }) => {
    expect((await request.get("/api/frame-check/my-portfolio")).status()).toBe(404);
    expect((await request.get("/api/frame-check/https%3A%2F%2Fexample.com")).status()).toBe(404);
  });
});

test.describe("local demos", () => {
  test("the guided storefront works from search to the end of the demo, without any request", async ({ page }) => {
    await prepare(page);
    await page.goto("/projects/rovado/studio#guided");
    const search = page.getByRole("searchbox", { name: "Search products" });
    await expect(search).toBeVisible();
    await page.waitForLoadState("networkidle");
    const requests: string[] = [];
    page.on("request", (request) => requests.push(request.url()));
    await search.fill("wireless earbuds");
    await expect(page.getByRole("button", { name: /^Add .* to the cart$/ })).toHaveCount(1);
    await page.getByRole("button", { name: "Add Wireless Earbuds to the cart" }).click();
    await page.getByRole("button", { name: "Wishlist: Wireless Earbuds" }).click();
    await page.getByRole("button", { name: /1 in the cart|Cart.*1/ }).click();
    await page.getByRole("button", { name: "One more Wireless Earbuds" }).click();
    await expect(page.locator("[data-studio]")).toContainText("$178");
    await page.getByRole("button", { name: "Check out" }).click();
    await expect(page.locator("[data-studio]")).toContainText("The demo stops here");
    expect(requests.filter((url) => !/_next|_rsc/.test(url))).toEqual([]);
    await page.getByRole("button", { name: "Reset the demo" }).click();
    await expect(page.getByRole("button", { name: /^Add .* to the cart$/ })).toHaveCount(12);
  });

  test("the showcase swaps real components without framing the site in itself", async ({ page }) => {
    await prepare(page);
    await page.goto("/projects/my-portfolio/studio");
    const demo = page.locator("[data-studio]");
    for (const [tab, text] of [["Skills", "Frontend"], ["Architecture", "Client"], ["Portals", "Rovado — Tech Marketplace"], ["AI Lab", "Train"]]) {
      await demo.getByRole("tab", { name: tab }).click();
      await expect(demo.getByRole("tabpanel").getByText(text).first(), tab).toBeVisible();
    }
    await expect(page.locator("iframe")).toHaveCount(0);
  });

  test("a search can be run, stepped, dragged and played to its solution", async ({ page }) => {
    await prepare(page, { reduceMotion: true });
    await page.goto("/projects/ai-labs-python/studio");
    const demo = page.locator("[data-studio]");
    await demo.getByRole("button", { name: "Run A*" }).click();
    await demo.getByRole("button", { name: "Pause" }).click({ timeout: 2_000 }).catch(() => {}); // It may already have finished.
    await demo.getByRole("slider").press("Home");
    await expect(demo.getByText(/^Opened board 1\./)).toBeVisible();
    await demo.getByRole("button", { name: "Step forward" }).click();
    await expect(demo.getByText(/^Opened board 2\./)).toBeVisible();
    await demo.getByRole("button", { name: "Go to the end" }).click();
    await expect(demo.getByText(/is the goal, 8 moves from the start/)).toBeVisible();
    await demo.getByRole("button", { name: "Play the solution" }).click();
    await expect(demo.getByText("Solved in 8 moves, the fewest possible.")).toBeVisible({ timeout: 10_000 });
    await expect(demo.getByText("(1, 2, 3, 4, 5, 6, 7, 8, 0)")).toBeVisible();
  });

  test("impossible boards are refused, and measurements are real", async ({ page }) => {
    await prepare(page);
    await page.goto("/projects/ai-labs-python/studio");
    const demo = page.locator("[data-studio]");
    await demo.getByRole("button", { name: "Measure both searches" }).click();
    const row = demo.getByRole("row", { name: /^Breadth-first/ });
    await expect(row).toContainText(/\d (µs|ms)/);
    await demo.getByRole("button", { name: "Swap two tiles" }).click();
    await demo.getByRole("button", { name: "Run Breadth-first" }).click();
    await expect(demo.getByText(/odd number of inversions/)).toBeVisible();
    await expect(demo.getByRole("button", { name: "Measure both searches" })).toBeDisabled();
    await demo.getByRole("button", { name: "Solve 60 boards" }).click();
    await expect(demo.getByRole("button", { name: "Solve new boards" })).toBeVisible({ timeout: 30_000 });
    await demo.getByRole("button", { name: "Show as a table" }).click();
    await expect(demo.getByRole("columnheader", { name: "Moves in the solution" })).toBeVisible();
  });

  test("an agent can be stepped forwards and back, and averaged", async ({ page }) => {
    await prepare(page);
    await page.goto("/projects/ai-labs-python/studio#agents");
    const demo = page.locator("[data-studio]");
    await demo.getByRole("button", { name: "Model-based" }).click();
    const forward = demo.getByRole("button", { name: "Step forward" });
    for (let i = 0; i < 6 && (await forward.isEnabled()); i++) await forward.click();
    await expect(demo.getByText("The agent has stopped.", { exact: false })).toBeVisible();
    await demo.getByRole("button", { name: "Step back" }).click();
    await expect(demo.getByText("The agent has stopped.", { exact: false })).toBeHidden();
    await demo.getByRole("button", { name: "Run a thousand starts" }).click();
    await expect(demo.getByRole("row", { name: /^Model-based/ })).toContainText("100%");
  });
});

test.describe("assistant in a studio", () => {
  test("knows which demo is open and returns focus", async ({ page }) => {
    await prepare(page);
    await page.goto("/projects/rovado/studio#guided");
    await expect(page.locator("#assistant-button")).toBeHidden();
    await page.getByRole("button", { name: "Ask about it" }).click();
    const panel = page.getByRole("dialog", { name: "Portfolio assistant" });
    await expect(panel.getByText("In the Rovado studio")).toBeVisible();
    await panel.getByRole("button", { name: "What is real and what is simulated here?" }).click();
    await expect(panel.getByText(/Products, prices and stock are invented samples/)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Ask about it" })).toBeFocused();
  });
});

test.describe("flying into a studio", () => {
  test.describe.configure({ mode: "default" });
  test.setTimeout(60_000);
  const gate = '#projects [data-stage="portals"][data-live]';

  test("the gate opens the studio, and the page comes back", async ({ page }) => {
    // One gate in a small window: a test machine without a graphics card has to draw every animated pixel itself.
    await page.setViewportSize({ width: 1024, height: 480 });
    await prepare(page, { quality: "balanced" });
    await page.goto("/projects/ai-labs-python");
    await expect(page.locator('[data-stage="portals"][data-live]')).toHaveCount(1, { timeout: 30_000 });
    // The title is up for one second. A slow machine can look too late, so the page itself notes that it appeared.
    await page.evaluate(() => {
      const seen = window as unknown as { entry?: string };
      new MutationObserver(() => (seen.entry ??= document.querySelector(".studio-entry")?.textContent ?? undefined)).observe(document.body, { childList: true, subtree: true });
    });
    await page.getByRole("link", { name: /^Enter the studio/ }).press("Enter", { timeout: 30_000 });
    await expect(page).toHaveURL(/\/projects\/ai-labs-python\/studio$/, { timeout: 30_000 });
    await expect(page.locator("html")).not.toHaveAttribute("data-entering");
    await expect(page.getByRole("heading", { level: 1, name: "AI Labs studio" })).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { entry?: string }).entry)).toContain("Opening the studio");
    await page.goBack();
    await expect(page.getByRole("heading", { level: 1, name: "AI Labs in Python" })).toBeVisible();
  });

  test("with reduced motion it is an ordinary link", async ({ page }) => {
    await prepare(page, { quality: "balanced", reduceMotion: true });
    await page.goto("/#projects");
    await page.locator("#projects [data-stage]").scrollIntoViewIfNeeded();
    await expect(page.locator(gate)).toHaveCount(1, { timeout: 30_000 });
    await page.evaluate(() => new MutationObserver(() => document.documentElement.dataset.entering && (document.title = "flew")).observe(document.documentElement, { attributes: true }));
    await page.locator("#projects").getByRole("link", { name: /^Enter the studio/ }).click();
    await expect(page).toHaveURL(/\/projects\/rovado\/studio$/, { timeout: 20_000 });
    expect(await page.title()).not.toBe("flew");
  });

  test("studios share the one canvas and free what they used", async ({ page }) => {
    await prepare(page, { quality: "balanced", reduceMotion: true });
    await page.addInitScript(() => {
      if (window !== window.top) return;
      const state = window as unknown as { buffers: number; listeners: number };
      state.buffers = 0;
      state.listeners = 0;
      const { createBuffer, deleteBuffer } = WebGL2RenderingContext.prototype;
      WebGL2RenderingContext.prototype.createBuffer = function () {
        state.buffers++;
        return createBuffer.call(this);
      };
      WebGL2RenderingContext.prototype.deleteBuffer = function (buffer) {
        if (buffer) state.buffers--;
        return deleteBuffer.call(this, buffer);
      };
      // Listeners on the window outlive a component, so those are the ones that can leak.
      const { addEventListener, removeEventListener } = window;
      window.addEventListener = function (this: Window, ...args: Parameters<typeof addEventListener>) {
        state.listeners++;
        return addEventListener.apply(window, args);
      } as typeof window.addEventListener;
      window.removeEventListener = function (this: Window, ...args: Parameters<typeof removeEventListener>) {
        state.listeners--;
        return removeEventListener.apply(window, args);
      } as typeof window.removeEventListener;
    });
    await page.goto("/projects/ai-labs-python/studio");
    const count = () => page.evaluate(() => ({ buffers: (window as unknown as { buffers: number }).buffers, listeners: (window as unknown as { listeners: number }).listeners }));
    const studios = page.getByRole("navigation", { name: "Other studios" });
    const round = async () => {
      await expect(page.locator('[data-stage="searchtree"][data-live]')).toHaveCount(1, { timeout: 30_000 });
      await studios.getByRole("link", { name: /Portfolio studio/ }).first().click();
      await expect(page.locator('[data-studio] [data-stage="engine"][data-live]')).toHaveCount(1, { timeout: 30_000 });
      await studios.getByRole("link", { name: /AI Labs/ }).click();
      await expect(page.locator('[data-stage="searchtree"][data-live]')).toHaveCount(1, { timeout: 30_000 });
      await page.waitForTimeout(200);
      return count();
    };
    await round();
    const settled = await round();
    for (let i = 0; i < 3; i++) await round();
    const after = await count();
    expect(after.buffers).toBeLessThanOrEqual(settled.buffers);
    expect(after.listeners).toBeLessThanOrEqual(settled.listeners + 1);
    await expect(page.locator(".world canvas")).toHaveCount(1);
  });
});
