import { expect, prepare, test } from "./helpers";

const live = '[data-stage="identity"][data-live]';

test.describe("3D profile", () => {
  test("every zone is ordinary text and has its own address", async ({ page }) => {
    await prepare(page);
    await page.goto("/profile");
    await expect(page.getByRole("heading", { level: 1, name: "The human behind the code" })).toBeVisible();
    await expect(page.getByText("Software Engineering × AI Integration").first()).toBeVisible();
    const tabs = page.getByRole("tablist", { name: "Parts of the profile" });
    for (const [tab, hash, text] of [["Engineering", "engineering", "Architectures to step through"], ["AI", "ai", "A network that learns"], ["Projects", "projects", "Rovado — Tech Marketplace"], ["Experience", "experience", "Printable résumé"], ["Connect", "connect", "mianusman.dev@gmail.com"]]) {
      await tabs.getByRole("tab", { name: tab, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`#${hash}$`));
      await expect(page.getByRole("tabpanel").getByText(text).first(), tab).toBeVisible();
    }
    await page.goto("/profile#ai");
    await expect(tabs.getByRole("tab", { name: "AI", exact: true })).toHaveAttribute("aria-selected", "true");
  });

  test("tabs move with the arrow keys", async ({ page }) => {
    await prepare(page);
    await page.goto("/profile");
    await page.getByRole("tab", { name: "Overview" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tab", { name: "Engineering" })).toBeFocused();
    await expect(page).toHaveURL(/#engineering$/);
  });

  test("a project in the profile opens its studio", async ({ page }) => {
    await prepare(page);
    await page.goto("/profile#projects");
    await page.getByRole("tabpanel").getByRole("link", { name: /studio/i }).first().click();
    await expect(page).toHaveURL(/\/projects\/rovado\/studio$/);
  });

  test("without WebGL there is a drawing and no dead 3D controls", async ({ page }) => {
    await prepare(page, { quality: "lite" });
    await page.goto("/profile");
    await expect(page.getByText("so this is a drawing")).toBeVisible();
    await expect(page.getByRole("group", { name: "3D view" })).toHaveCount(0);
    await expect(page.locator('[data-stage="identity"] img').first()).toBeVisible();
  });

  test("the homepage, About page and bar lead to it", async ({ page }) => {
    await prepare(page);
    await page.goto("/");
    await page.locator("#about").getByRole("link", { name: "Explore my 3D profile" }).click();
    await expect(page).toHaveURL(/\/profile$/);
    await page.goto("/about");
    await expect(page.getByRole("main").getByRole("link", { name: /3D profile/ }).first()).toBeVisible();
    await page.getByRole("banner").getByRole("link", { name: /profile/i }).first().click();
    await expect(page).toHaveURL(/\/profile$/);
  });
});

test.describe("3D profile, drawn", () => {
  test.describe.configure({ mode: "default" });
  test.setTimeout(60_000);

  test("the sculpture turns, zooms, focuses and resets", async ({ page }) => {
    await prepare(page, { quality: "balanced", reduceMotion: true });
    await page.goto("/profile");
    await expect(page.locator(live)).toHaveCount(1, { timeout: 30_000 });
    const view = page.getByRole("group", { name: "3D view" });
    const reset = view.getByRole("button", { name: "Reset view" });
    await expect(reset).toBeDisabled();

    // By keyboard, on the scene itself.
    await page.getByRole("group", { name: /^3D portrait of/ }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(reset).toBeEnabled();
    await page.keyboard.press("0");
    await expect(reset).toBeDisabled();

    // By dragging.
    const box = (await page.locator(live).boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.6);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.72, box.y + box.height * 0.6, { steps: 6 });
    await page.mouse.up();
    await expect(reset).toBeEnabled();
    await reset.click();
    await expect(reset).toBeDisabled();

    // Zoom stops at its limits.
    const closer = view.getByRole("button", { name: "Zoom in" });
    for (let i = 0; i < 12 && (await closer.isEnabled()); i++) await closer.click();
    await expect(closer).toBeDisabled();

    await view.getByRole("button", { name: "Side", exact: true }).click();
    await expect(view.getByRole("button", { name: "Side", exact: true })).toHaveAttribute("aria-pressed", "true");
    await view.getByRole("button", { name: "Particles" }).click();
    await view.getByRole("button", { name: "Focus" }).click();
    await page.keyboard.press("Escape");
    await expect(view.getByRole("button", { name: "Focus" })).toHaveAttribute("aria-pressed", "false");
    await reset.click();
    await expect(view.getByRole("button", { name: "Front" })).toHaveAttribute("aria-pressed", "true");
    await expect(view.getByRole("button", { name: "Particles" })).toHaveAttribute("aria-pressed", "false");
  });

  test("a skill can be picked in the scene or in the text", async ({ page }) => {
    await prepare(page, { quality: "balanced", reduceMotion: true });
    await page.goto("/profile#engineering");
    await expect(page.locator(live)).toHaveCount(1, { timeout: 30_000 });
    const label = page.locator(live).locator('[data-anchor^="s:"]').first();
    const name = (await label.textContent())!.trim();
    await label.click();
    await expect(label).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("tabpanel")).toContainText(name);
  });

  test("the profile adds no second canvas and frees its memory", async ({ page }) => {
    await prepare(page, { quality: "balanced", reduceMotion: true });
    await page.addInitScript(() => {
      const state = window as unknown as { buffers: number };
      state.buffers = 0;
      const { createBuffer, deleteBuffer } = WebGL2RenderingContext.prototype;
      WebGL2RenderingContext.prototype.createBuffer = function () {
        state.buffers++;
        return createBuffer.call(this);
      };
      WebGL2RenderingContext.prototype.deleteBuffer = function (buffer) {
        if (buffer) state.buffers--;
        return deleteBuffer.call(this, buffer);
      };
    });
    await page.goto("/profile");
    const buffers = () => page.evaluate(() => (window as unknown as { buffers: number }).buffers);
    const banner = page.getByRole("banner");
    // Out to a page of text and back, several times.
    const round = async () => {
      await expect(page.locator(live)).toHaveCount(1, { timeout: 30_000 });
      await banner.getByRole("link", { name: "Experience" }).click();
      await expect(page).toHaveURL(/\/experience$/);
      await expect(page.locator(live)).toHaveCount(0);
      await page.goBack();
      await expect(page.locator(live)).toHaveCount(1, { timeout: 30_000 });
      await page.waitForTimeout(200);
      return buffers();
    };
    await round();
    const settled = await round();
    for (let i = 0; i < 3; i++) await round();
    expect(await buffers()).toBeLessThanOrEqual(settled);
    await expect(page.locator(".world canvas")).toHaveCount(1);
  });
});
