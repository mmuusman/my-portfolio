import { expect, overflow, prepare, test } from "./helpers";

const PAGES = [
  ["/", "Mian Muhammad Usman"],
  ["/projects", "Projects"],
  ["/projects/rovado", "Rovado — Tech Marketplace"],
  ["/projects/my-portfolio", "Developer Portfolio"],
  ["/projects/frontend-portfolio", "Frontend Portfolio"],
  ["/projects/ai-labs-python", "AI Labs in Python"],
  ["/projects/rovado/studio", "Rovado studio"],
  ["/projects/my-portfolio/studio", "Portfolio studio"],
  ["/projects/frontend-portfolio/studio", "Frontend studio"],
  ["/projects/ai-labs-python/studio", "AI Labs studio"],
  ["/profile", "The human behind the code"],
  ["/lab", "Engineering lab"],
  ["/about", "About me"],
  ["/experience", "Experience"],
  ["/contact", "Contact"],
] as const;

test.describe("pages", () => {
  for (const [path, heading] of PAGES) {
    test(`${path} has one h1, unique metadata and no overflow`, async ({ page }) => {
      await prepare(page);
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page.getByRole("heading", { level: 1 })).toContainText(heading.split(" ")[0]);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${path === "/" ? "vercel\\.app/?" : path}$`));
      expect(await page.locator('meta[name="description"]').getAttribute("content")).toBeTruthy();
      expect(await page.locator('meta[property="og:image"]').first().getAttribute("content")).toContain("opengraph-image");
      expect(await page.locator('meta[name="twitter:title"]').getAttribute("content")).toContain(heading.split(" ")[0]);
      expect(await overflow(page)).toBeLessThanOrEqual(0);
    });
  }

  test("content is readable without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    for (const text of ["Software Engineering × AI Integration", "Full Stack Development Intern", "Rovado — Tech Marketplace", "Iqra University"]) await expect(page.getByText(text).filter({ visible: true }).first()).toBeVisible();
    await context.close();
  });

  test("unknown addresses return 404 with a way back", async ({ page, problems }) => {
    const response = await page.goto("/projects/not-a-project");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("link", { name: "Go to the homepage" })).toBeVisible();
    problems.length = 0; // The browser logs the 404 itself.
  });

  test("every internal link and in-page target exists", async ({ page, request }) => {
    test.setTimeout(60_000);
    await prepare(page);
    const links = new Set<string>();
    for (const [path] of PAGES) {
      await page.goto(path);
      for (const href of await page.locator("a[href]").evaluateAll((items) => items.map((item) => (item as HTMLAnchorElement).href))) links.add(href);
    }
    const origin = new URL(page.url()).origin;
    const internal = [...links].filter((href) => href.startsWith(origin));
    expect(internal.length).toBeGreaterThan(10);
    for (const href of internal) {
      const url = new URL(href);
      const response = await request.get(url.pathname + url.search);
      expect(response.status(), href).toBe(200);
      if (url.hash) expect(await response.text(), href).toContain(`id="${url.hash.slice(1)}"`);
    }
  });

  test("sitemap, robots, icons and share images are served", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    for (const [path] of PAGES) expect(sitemap).toContain(`vercel.app${path === "/" ? "" : path}</loc>`);
    expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /api/");
    for (const path of ["/icon.svg", "/favicon.ico", "/profile.jpg", "/previews/frontend-portfolio/index.html"]) expect((await request.get(path)).status(), path).toBe(200);
  });

  test("security headers are set", async ({ request }) => {
    const headers = (await request.get("/")).headers();
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'self'");
    expect(headers["content-security-policy"]).not.toContain("unsafe-eval");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-powered-by"]).toBeUndefined();
  });
});

test.describe("navigation", () => {
  test("the bar jumps to sections on the homepage and marks the current one", async ({ page }) => {
    await prepare(page, { reduceMotion: true });
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Primary" });
    await nav.getByRole("link", { name: "Projects" }).click();
    await expect(page).toHaveURL(/#projects$/);
    await expect(nav.getByRole("link", { name: "Projects" })).toHaveAttribute("aria-current", "true");
    await expect(page.getByRole("heading", { name: "Four projects, all public" })).toBeInViewport();
  });

  test("the bar moves between pages elsewhere", async ({ page }) => {
    await prepare(page);
    await page.goto("/about");
    const nav = page.getByRole("navigation", { name: "Primary" });
    await nav.getByRole("link", { name: "Lab" }).click();
    await expect(page).toHaveURL(/\/lab$/);
    await expect(nav.getByRole("link", { name: "Lab" })).toHaveAttribute("aria-current", "page");
  });

  test("skip link moves to the content", async ({ page }) => {
    await prepare(page);
    await page.goto("/about");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
  });

  test("command palette works from the keyboard and returns focus", async ({ page }) => {
    await prepare(page);
    await page.goto("/about");
    const search = page.getByRole("button", { name: "Search and commands" });
    await search.focus();
    await page.keyboard.press("Control+k");
    const input = page.getByRole("combobox", { name: /Search projects/ });
    await expect(input).toBeFocused();
    await input.fill("rovado");
    await expect(page.getByRole("option").first()).toContainText("Rovado");
    await page.keyboard.press("Escape");
    await expect(input).toBeHidden();
    await expect(search).toBeFocused();
    await page.keyboard.press("Control+k");
    await input.fill("neural network");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/lab$/);
    await expect(input).toBeHidden();
  });

  test("palette says so when nothing matches", async ({ page }) => {
    await prepare(page);
    await page.goto("/about");
    await page.keyboard.press("Control+k");
    await page.getByRole("combobox", { name: /Search projects/ }).fill("qq");
    await expect(page.getByText("Nothing matches")).toBeVisible();
  });
});

test.describe("preferences", () => {
  test("theme switches, survives a reload and changes the colours", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await prepare(page);
    await page.goto("/about");
    const background = () => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
    const dark = await background();
    await page.getByRole("banner").getByRole("button", { name: /light theme/i }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect.poll(background).not.toBe(dark);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    // Going back to the system's own theme lets the site follow the system again.
    await page.getByRole("banner").getByRole("button", { name: /dark theme/i }).click();
    await expect(page.locator("html")).not.toHaveAttribute("data-theme");
    await expect.poll(background).toBe(dark);
  });

  test("quality choice is saved, and reduced motion can be switched on", async ({ page }) => {
    await prepare(page);
    await page.goto("/about");
    await page.getByRole("button", { name: "Display and sound settings" }).click();
    const panel = page.getByRole("dialog", { name: "Display and sound settings" });
    await expect(panel.getByRole("radio", { name: /Lite/ })).toBeChecked();
    await panel.getByRole("radio", { name: /Balanced/ }).check();
    await panel.getByRole("switch", { name: /Reduce motion/ }).check();
    await expect(page.locator("html")).toHaveAttribute("data-reduce-motion", "");
    await expect(panel.getByRole("switch", { name: /Sound/ })).not.toBeChecked();
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await page.reload();
    await page.getByRole("button", { name: "Display and sound settings" }).click();
    await expect(panel.getByRole("radio", { name: /Balanced/ })).toBeChecked();
    await expect(panel.getByRole("switch", { name: /Reduce motion/ })).toBeChecked();
  });

  test("sound starts off on every visit", async ({ page }) => {
    await prepare(page);
    await page.goto("/about");
    await page.getByRole("button", { name: "Display and sound settings" }).click();
    const sound = page.getByRole("switch", { name: /Sound/ });
    await sound.check();
    await expect(sound).toBeChecked();
    await page.reload();
    await page.getByRole("button", { name: "Display and sound settings" }).click();
    await expect(sound).not.toBeChecked();
  });

  test("the entrance can be skipped and does not repeat", async ({ page }) => {
    await prepare(page, { intro: true });
    await page.goto("/");
    await page.getByRole("button", { name: "Skip intro" }).click();
    await expect(page.getByRole("button", { name: "Skip intro" })).toBeHidden();
    await page.reload();
    await expect(page.getByRole("button", { name: "Skip intro" })).toBeHidden();
  });

  test("going back to the top is instant with system reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await prepare(page);
    await page.goto("/about");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const button = page.getByRole("button", { name: "Back to top" });
    await expect(button).toBeVisible();
    // Read in the same step as the click: a glide would still be near the bottom.
    expect(await button.evaluate((element: HTMLElement) => (element.click(), window.scrollY))).toBe(0);
  });

  test("system reduced motion shows no entrance", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Skip intro" })).toBeHidden();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});
