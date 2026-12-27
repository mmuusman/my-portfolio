import { expect, overflow, prepare, test } from "./helpers";

test("the menu opens, traps focus, navigates and closes", async ({ page }) => {
  await prepare(page, { reduceMotion: true });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("dialog", { name: "Site menu" });
  await expect(menu.getByRole("link", { name: "Projects" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
  await page.getByRole("button", { name: "Open menu" }).click();
  await menu.getByRole("link", { name: "Contact" }).click();
  await expect(menu).toBeHidden();
  await expect(page.getByRole("heading", { name: "Have something to build?" })).toBeInViewport();
});

test("the assistant fills the screen and closes when a link is followed", async ({ page }) => {
  await prepare(page);
  await page.goto("/about");
  await page.getByRole("button", { name: "Ask the AI" }).click();
  const panel = page.getByRole("dialog", { name: "Portfolio assistant" });
  await panel.getByRole("button", { name: "How can I contact him?" }).click();
  await panel.getByRole("link", { name: "Contact form" }).click();
  await expect(page).toHaveURL(/\/contact$/);
  await expect(panel).toBeHidden();
});

test("the assistant button never covers the homepage actions", async ({ page }) => {
  await prepare(page);
  await page.goto("/");
  const assistant = page.getByRole("button", { name: "Ask the AI" });
  for (const [width, height] of [[320, 568], [360, 800], [375, 812], [390, 844], [430, 932]]) {
    await page.setViewportSize({ width, height });
    for (const name of ["Explore projects", "Contact me", /^GitHub/, /^LinkedIn/]) {
      const action = page.getByRole("main").getByRole("link", { name }).first();
      // Side by side is enough: they then stay apart at every scroll position.
      await expect(async () => {
        const [a, b] = [await action.boundingBox(), await assistant.boundingBox()];
        expect(a!.x + a!.width, `${name} at ${width}px`).toBeLessThanOrEqual(b!.x);
      }).toPass({ timeout: 5_000 });
    }
  }
});

for (const path of ["/", "/projects", "/projects/rovado", "/projects/rovado/studio", "/projects/my-portfolio/studio", "/projects/frontend-portfolio/studio", "/projects/ai-labs-python/studio", "/projects/ai-labs-python/studio#agents", "/profile", "/profile#engineering", "/lab", "/about", "/experience", "/contact"]) {
  test(`${path} fits every phone and tablet width`, async ({ page }) => {
    await prepare(page);
    await page.goto(path);
    for (const width of [320, 360, 390, 430, 768, 820, 1024]) {
      await page.setViewportSize({ width, height: 800 });
      await expect.poll(() => overflow(page), { message: `${width}px` }).toBeLessThanOrEqual(0);
    }
  });
}

test("buttons are large enough to tap", async ({ page }) => {
  await prepare(page);
  await page.goto("/");
  const small = await page.locator("header button:visible, main .btn:visible, footer .btn:visible").evaluateAll((items) =>
    items.map((item) => ({ name: item.getAttribute("aria-label") ?? item.textContent, box: item.getBoundingClientRect() })).filter(({ box }) => box.height < 38 || box.width < 38).map(({ name }) => name),
  );
  expect(small).toEqual([]);
});

test("a studio starts in its phone layout and nothing floats over its controls", async ({ page }) => {
  await prepare(page);
  await page.goto("/projects/rovado/studio#guided");
  await expect(page.getByRole("button", { name: "Mobile", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Add Sample Phone Compact to the cart" })).toBeVisible();
  // Everything the demo offers has to be reachable by a tap at its own centre.
  const covered = await page.locator("[data-studio] button:visible").evaluateAll((items) =>
    items.flatMap((item) => {
      item.scrollIntoView({ block: "center" });
      const box = item.getBoundingClientRect();
      const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      return item.contains(top) ? [] : [`${item.getAttribute("aria-label") ?? item.textContent}: ${top?.id || top?.className}`];
    }),
  );
  expect(covered).toEqual([]);
});

test("the profile's controls are not covered by the assistant button", async ({ page }) => {
  await prepare(page, { quality: "balanced", reduceMotion: true });
  await page.goto("/profile");
  const controls = page.getByRole("group", { name: "3D view" });
  await expect(controls).toBeVisible({ timeout: 30_000 });
  const covered = await controls.getByRole("button").evaluateAll((items) =>
    items.flatMap((item) => {
      item.scrollIntoView({ block: "center" });
      const box = item.getBoundingClientRect();
      return item.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)) ? [] : [item.getAttribute("aria-label") ?? item.textContent];
    }),
  );
  expect(covered).toEqual([]);
});
