import { expect, prepare, test } from "./helpers";

test.describe("projects", () => {
  test("search, filter and clear", async ({ page }) => {
    await prepare(page);
    await page.goto("/projects");
    const count = page.getByText(/^\d of 4 projects/);
    await page.getByRole("searchbox", { name: "Search projects" }).fill("vacuum");
    await expect(count).toHaveText("1 of 4 projects");
    await page.getByRole("searchbox", { name: "Search projects" }).fill("nothing like this");
    await expect(page.getByText("No project matches")).toBeVisible();
    await page.getByRole("button", { name: "Clear filters" }).click();
    await page.getByLabel("Technology").selectOption("Supabase");
    await expect(page).toHaveURL(/tech=Supabase/);
    await expect(count).toContainText("1 of 4 projects using Supabase");
  });

  test("a filtered address can be shared", async ({ page }) => {
    await prepare(page);
    await page.goto("/projects?tech=REST%20APIs");
    await expect(page.getByText("2 of 4 projects using REST APIs")).toBeVisible();
  });

  test("compare shows verified technologies side by side", async ({ page }) => {
    await prepare(page);
    await page.goto("/projects");
    await page.getByRole("button", { name: "Compare Rovado — Tech Marketplace" }).click();
    await page.getByRole("button", { name: "Compare Frontend Portfolio" }).click();
    const table = page.getByRole("table");
    await expect(table.getByRole("columnheader")).toHaveCount(2);
    await expect(table).toContainText("Supabase");
    await expect(table).toContainText("HTML5");
  });

  test("the quick view opens, closes with Escape and returns focus", async ({ page }) => {
    await prepare(page);
    await page.goto("/#projects");
    const open = page.getByRole("button", { name: "Open project" });
    await open.click();
    const dialog = page.getByRole("dialog", { name: /Rovado.*details/ });
    await expect(dialog.getByRole("heading", { name: "Engineering decisions" })).toBeVisible();
    await expect(dialog.getByRole("link", { name: /Source/ })).toHaveAttribute("href", "https://github.com/mmuusman/rovado-ecommerce-");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(open).toBeFocused();
  });

  test("gates can be changed with buttons", async ({ page }) => {
    await prepare(page);
    await page.goto("/#projects");
    await page.getByRole("button", { name: "Next project" }).click();
    await expect(page.locator("#projects").getByRole("heading", { level: 3, name: "Developer Portfolio" })).toBeVisible();
    await page.getByRole("button", { name: "Previous project" }).click();
    await page.getByRole("button", { name: "Previous project" }).click();
    await expect(page.locator("#projects").getByRole("heading", { level: 3, name: "AI Labs in Python" })).toBeVisible();
  });

  test("the static preview runs in an isolated frame", async ({ page }) => {
    await prepare(page);
    await page.goto("/projects/frontend-portfolio");
    await page.getByRole("button", { name: "Run it here" }).click();
    const frame = page.locator("iframe");
    await expect(frame).toHaveAttribute("sandbox", /^(?!.*allow-same-origin)/);
    await expect(page.frameLocator("iframe").getByText("About Me").first()).toBeVisible();
    await page.getByRole("button", { name: "Close the live preview" }).click();
    await expect(frame).toHaveCount(0);
  });

  test("copy link reports the result", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await prepare(page);
    await page.goto("/projects/rovado");
    await page.getByRole("button", { name: "Copy link" }).click();
    await expect(page.getByRole("button", { name: "Link copied" })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/\/projects\/rovado$/);
  });
});

test.describe("lab", () => {
  test("the network learns the checkerboard", async ({ page }) => {
    test.setTimeout(60_000);
    await prepare(page);
    await page.goto("/lab");
    await page.getByRole("button", { name: "Train it" }).click();
    await expect(page.getByText("Learned.")).toBeVisible({ timeout: 40_000 });
    await page.getByRole("button", { name: "Forget" }).click();
    await expect(page.getByText("The weights are random")).toBeVisible();
  });

  test("the puzzle is solved, compared and refused when impossible", async ({ page }) => {
    await prepare(page);
    await page.goto("/lab#algorithms");
    await page.getByRole("button", { name: "Solve with A*" }).click();
    await expect(page.getByText("Solved.", { exact: true })).toBeVisible();
    await expect(page.getByRole("table")).toContainText("Breadth-first");
    await page.getByRole("button", { name: "Make it impossible" }).click();
    await page.getByRole("button", { name: "Solve with Breadth-first" }).click();
    await expect(page.getByText("This board cannot be solved")).toBeVisible();
  });

  test("vacuum agents run from the keyboard tabs", async ({ page }) => {
    await prepare(page);
    await page.goto("/lab#algorithms");
    await page.getByRole("tab", { name: "8-puzzle search" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tab", { name: "Vacuum world" })).toBeFocused();
    await page.getByRole("button", { name: "Model-based", exact: true }).click();
    const step = page.getByRole("tabpanel").getByRole("button", { name: "Step" });
    for (let i = 0; i < 8 && (await step.isEnabled()); i++) await step.click();
    await expect(step).toBeDisabled();
  });

  test("a request with an expired session stops at sign-in", async ({ page }) => {
    await prepare(page);
    await page.goto("/lab#request");
    await page.getByLabel("Session").selectOption("expired");
    await page.getByRole("button", { name: "Send the request" }).click();
    await expect(page.getByText(/HTTP 401/)).toBeVisible({ timeout: 12_000 });
  });

  test("the builder finds a leaked key and accepts the fix", async ({ page }) => {
    await prepare(page);
    await page.goto("/lab#builder");
    await page.getByRole("button", { name: "Find the mistakes" }).click();
    await expect(page.getByText(/API key would be visible to everyone/)).toBeVisible();
    await page.getByRole("button", { name: "RAG assistant" }).click();
    await expect(page.getByText("No problems found")).toBeVisible();
    const stage = page.locator("#builder [data-stage]");
    await stage.getByRole("button", { name: "Frontend" }).click();
    await stage.getByRole("button", { name: "Model" }).click();
    await expect(page.getByText(/API key would be visible to everyone/)).toBeVisible();
  });
});

test.describe("homepage boards", () => {
  test("architecture steps and parts are explained", async ({ page }) => {
    await prepare(page);
    await page.goto("/#architecture");
    const section = page.locator("#architecture");
    await expect(section.getByText("Conceptual model, not a specific repository.")).toBeVisible();
    await section.getByRole("button", { name: "Rovado" }).click();
    await expect(section.getByRole("link", { name: /View source/ })).toHaveAttribute("href", /rovado-ecommerce/);
    await section.getByRole("button", { name: "Next step" }).click();
    await expect(section.getByText(/Step 2 of/)).toBeVisible();
  });

  test("skills lead to the projects that use them", async ({ page }) => {
    await prepare(page);
    await page.goto("/#skills");
    const section = page.locator("#skills");
    await section.getByRole("group", { name: "Skill categories" }).getByRole("button", { name: "Databases" }).click();
    await section.getByRole("listitem").getByRole("button", { name: "Supabase" }).click();
    await section.getByRole("link", { name: "Rovado — Tech Marketplace" }).click();
    await expect(page).toHaveURL(/\/projects\/rovado$/);
  });

  test("the identity card turns over", async ({ page }) => {
    await prepare(page, { reduceMotion: true });
    await page.goto("/about");
    await page.getByRole("button", { name: "Turn the card over" }).click();
    await expect(page.getByText("Based in", { exact: true })).toBeVisible();
  });
});

test.describe("contact form", () => {
  const fill = async (page: import("@playwright/test").Page) => {
    await page.getByLabel("Name").fill("Test Visitor");
    await page.getByRole("textbox", { name: "Email" }).fill("visitor@example.com");
    await page.getByLabel("Message").fill("A message long enough to send.");
  };

  test("explains what is missing and focuses the first problem", async ({ page }) => {
    await prepare(page);
    await page.goto("/contact");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Please enter your name.")).toBeVisible();
    await expect(page.getByLabel("Name")).toBeFocused();
  });

  test("reports success only after Formspree accepts", async ({ page }) => {
    await prepare(page);
    let body: Record<string, string> = {};
    await page.route("https://formspree.io/**", (route) => {
      body = route.request().postDataJSON();
      return route.fulfill({ status: 200, json: { ok: true }, headers: { "access-control-allow-origin": "*" } });
    });
    await page.goto("/contact");
    await fill(page);
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByRole("heading", { name: "Message sent" })).toBeVisible();
    expect(body).toMatchObject({ name: "Test Visitor", email: "visitor@example.com" });
  });

  test("keeps the message when delivery fails", async ({ page, problems }) => {
    await prepare(page);
    await page.route("https://formspree.io/**", (route) => route.fulfill({ status: 500, json: {}, headers: { "access-control-allow-origin": "*" } }));
    await page.goto("/contact");
    await fill(page);
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Your message was not delivered.")).toBeVisible();
    await expect(page.getByLabel("Message")).toHaveValue("A message long enough to send.");
    await expect(page.getByRole("heading", { name: "Message sent" })).toBeHidden();
    problems.length = 0; // The browser logs the simulated 500.
  });
});
