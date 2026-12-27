import { expect, overflow, prepare, test } from "./helpers";

const live = (scene: string) => `[data-stage="${scene}"][data-live]`;

test.describe("3D world", () => {
  test.describe.configure({ mode: "default" });
  test.setTimeout(60_000);

  test("one canvas draws each scene as it comes into view", async ({ page }) => {
    await prepare(page, { quality: "balanced", reduceMotion: true });
    await page.goto("/");
    for (const [scene, id] of [["engine", "top"], ["architecture", "architecture"], ["constellation", "skills"], ["portals", "projects"], ["network", "lab"], ["timeline", "experience"]]) {
      await page.evaluate((id) => document.getElementById(id)?.scrollIntoView(), id);
      await page.locator(`[data-stage="${scene}"]`).scrollIntoViewIfNeeded();
      await expect(page.locator(live(scene)), scene).toHaveCount(1, { timeout: 30_000 });
    }
    await expect(page.locator("canvas:not([role])")).toHaveCount(1);
  });

  test("the immersive view borrows the canvas and gives it back", async ({ page }) => {
    await prepare(page, { quality: "balanced", reduceMotion: true });
    await page.goto("/");
    await expect(page.locator(live("engine"))).toHaveCount(1, { timeout: 30_000 });
    await page.getByRole("button", { name: "Immersive view" }).click();
    const view = page.getByRole("dialog", { name: "Immersive view" });
    await expect(view.locator("canvas:not([role])")).toHaveCount(1);
    await view.getByRole("button", { name: "Timeline" }).click();
    await expect(view.locator(live("timeline"))).toHaveCount(1, { timeout: 30_000 });
    await page.keyboard.press("Escape");
    await expect(view).toBeHidden();
    await expect(page.locator(".world canvas")).toHaveCount(1);
  });

  test("switching to Lite removes the canvas and keeps the labels usable", async ({ page }) => {
    await prepare(page, { quality: "balanced", reduceMotion: true });
    await page.goto("/");
    await expect(page.locator(live("engine"))).toHaveCount(1, { timeout: 30_000 });
    await page.getByRole("button", { name: "Display and sound settings" }).click();
    await page.getByRole("radio", { name: /Lite/ }).check();
    await expect(page.locator(".world canvas")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await page.locator('[data-stage="engine"]').getByRole("button", { name: "Backend" }).click();
    await expect(page.locator("#module-note")).toContainText("APIs and application logic");
  });

  test("without WebGL the site shows drawings and says why", async ({ page }) => {
    await prepare(page, { quality: "auto" });
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        return type.startsWith("webgl") ? null : (original as (...args: unknown[]) => unknown).call(this, type, ...rest);
      } as typeof original;
    });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.getByRole("button", { name: "Display and sound settings" }).click();
    await expect(page.getByText(/Showing drawings/)).toBeVisible({ timeout: 10_000 });
    await expect(page.locator(".world canvas")).toHaveCount(0);
  });

  test("a lost WebGL context falls back and recovers", async ({ page }) => {
    await prepare(page, { quality: "balanced", reduceMotion: true });
    await page.goto("/");
    await expect(page.locator(live("engine"))).toHaveCount(1, { timeout: 30_000 });
    await page.evaluate(() => {
      const gl = document.querySelector<HTMLCanvasElement>(".world canvas")!.getContext("webgl2")!;
      const extension = gl.getExtension("WEBGL_lose_context")!;
      (window as unknown as { restore: () => void }).restore = () => extension.restoreContext();
      extension.loseContext();
    });
    await expect(page.locator(live("engine"))).toHaveCount(0);
    await page.evaluate(() => (window as unknown as { restore: () => void }).restore());
    await expect(page.locator(live("engine"))).toHaveCount(1, { timeout: 30_000 });
  });

  test("moving between pages and resizing never adds canvases or overflow", async ({ page }) => {
    await prepare(page, { quality: "balanced", reduceMotion: true });
    await page.goto("/");
    await expect(page.locator(live("engine"))).toHaveCount(1, { timeout: 30_000 });
    for (const name of ["Projects", "Lab"]) {
      await page.keyboard.press("Control+k");
      await page.getByRole("combobox", { name: /Search projects/ }).fill(name === "Lab" ? "engineering lab" : "all projects");
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(name === "Lab" ? /\/lab$/ : /\/projects$/);
    }
    for (const width of [360, 820, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      // Viewport-sized type settles one frame after a resize.
      await expect.poll(() => overflow(page), { message: `${width}px` }).toBeLessThanOrEqual(0);
    }
    await expect(page.locator(".world canvas")).toHaveCount(1);
  });
});
