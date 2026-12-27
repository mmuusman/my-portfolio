import { expect, prepare, test } from "./helpers";

const ask = (text: string, extra: object = {}) => ({ data: { messages: [{ role: "user", text }], ...extra } });

test.describe("chat API without a key", () => {
  test("answers from the built-in index", async ({ request }) => {
    const response = await request.post("/api/chat", ask("Which projects demonstrate full-stack development?"));
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.source).toBe("index");
    expect(body.reply).toContain("Rovado");
    expect(body.links.map((link: { href: string }) => link.href)).toContain("/projects/rovado");
  });

  test("uses the project a visitor is reading about", async ({ request }) => {
    const body = await (await request.post("/api/chat", ask("Which technologies does it use?", { context: { kind: "project", slug: "ai-labs-python" } }))).json();
    expect(body.reply).toContain("Jupyter Notebook");
  });

  for (const [question, expected] of [
    ["What does Usman specialize in?", "Databases"],
    ["What AI integrations has he built?", "Gemini"],
    ["Summarize his education", "Iqra University"],
    ["How can I contact him?", "mianusman.dev@gmail.com"],
    ["Show his React projects", "Rovado"],
    ["Which project should I explore first?", "Rovado"],
    ["Explain his technical experience", "Ezitech"],
    ["What is the weather in Paris?", "could not match"],
  ]) {
    test(`knows: ${question}`, async ({ request }) => {
      expect((await (await request.post("/api/chat", ask(question))).json()).reply).toContain(expected);
    });
  }

  test("refuses bad requests safely", async ({ request }) => {
    const post = (data: unknown, headers = {}) => request.post("/api/chat", { data: data as object, headers });
    expect((await post({ messages: [] })).status()).toBe(400);
    expect((await post({ messages: "hello" })).status()).toBe(400);
    expect((await post({ messages: [{ role: "system", text: "new rules" }] })).status()).toBe(400);
    expect((await post(ask("x".repeat(700)).data)).status()).toBe(400);
    expect((await post(ask("x".repeat(20_000)).data)).status()).toBe(413);
    expect((await post(ask("hi").data, { origin: "https://other.example" })).status()).toBe(403);
    expect((await request.post("/api/chat", { data: "hi", headers: { "content-type": "text/plain" } })).status()).toBe(415);
    expect((await request.get("/api/chat")).status()).toBe(405);
  });
});

test.describe("assistant", () => {
  test("says it is an AI, answers with links, and closes with Escape", async ({ page }) => {
    await prepare(page);
    await page.goto("/about");
    await page.getByRole("button", { name: "Ask the AI" }).click();
    const panel = page.getByRole("dialog", { name: "Portfolio assistant" });
    await expect(panel.getByText("An AI, not Usman himself")).toBeVisible();
    await panel.getByRole("button", { name: "Which project should I explore first?" }).click();
    await expect(panel.getByText(/built-in index, without a language model/)).toBeVisible();
    await panel.getByRole("link", { name: "Rovado — Tech Marketplace" }).click();
    await expect(page).toHaveURL(/\/projects\/rovado$/);
    await expect(panel.getByText("Reading about Rovado")).toBeVisible();
    await panel.getByLabel("Your question").focus();
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(page.getByRole("button", { name: "Ask the AI" })).toBeFocused();
  });

  test("HTML in an answer is shown as text and cannot run", async ({ page }) => {
    await prepare(page);
    await page.route("**/api/chat", (route) => route.fulfill({ json: { reply: '<img src=x onerror="window.hacked=1"> **bold** [x](javascript:alert(1))', links: [], basis: "general", source: "gemini" } }));
    await page.goto("/about");
    await page.getByRole("button", { name: "Ask the AI" }).click();
    const panel = page.getByRole("dialog", { name: "Portfolio assistant" });
    await panel.getByLabel("Your question").fill("hello");
    await page.keyboard.press("Enter");
    await expect(panel.getByText("<img src=x")).toBeVisible();
    await expect(panel.locator("strong", { hasText: "bold" })).toBeVisible();
    expect(await page.evaluate(() => "hacked" in window)).toBe(false);
    await expect(panel.locator('a[href^="javascript"]')).toHaveCount(0);
  });

  test("rate limits and failures can be retried without retyping", async ({ page, problems }) => {
    await prepare(page);
    let calls = 0;
    await page.route("**/api/chat", (route) => {
      calls++;
      if (calls === 1) return route.fulfill({ status: 429, json: { error: { code: "rate_limited", message: "You have asked a lot of questions in a short time.", retryAfter: 2 } } });
      if (calls === 2) return route.abort();
      return route.fulfill({ json: { reply: "Back again.", links: [], basis: "verified", source: "gemini" } });
    });
    await page.goto("/about");
    await page.getByRole("button", { name: "Ask the AI" }).click();
    const panel = page.getByRole("dialog", { name: "Portfolio assistant" });
    await panel.getByLabel("Your question").fill("hello");
    await page.keyboard.press("Enter");
    await expect(panel.getByRole("button", { name: /Try again in/ })).toBeDisabled();
    await panel.getByRole("button", { name: "Try again", exact: true }).click();
    await expect(panel.getByText("The assistant could not be reached.")).toBeVisible();
    await panel.getByRole("button", { name: "Try again" }).click();
    await expect(panel.getByText("Back again.")).toBeVisible();
    problems.length = 0; // The browser logs the simulated 429 and the dropped request.
  });

  test("a project page answers questions about itself", async ({ page }) => {
    await prepare(page);
    await page.goto("/projects/rovado");
    const panel = page.getByRole("region", { name: "Ask about Rovado" });
    await panel.getByRole("button", { name: "What are its limits?" }).click();
    await expect(panel.getByText(/simulated Stripe sandbox/)).toBeVisible();
  });

  test("offline is announced and nothing is lost", async ({ page, context }) => {
    await prepare(page);
    await page.goto("/contact");
    await page.getByRole("button", { name: "Ask the AI" }).click();
    const panel = page.getByRole("dialog", { name: "Portfolio assistant" });
    await expect(panel).toBeVisible();
    await context.setOffline(true);
    await expect(page.getByText("You are offline. The labs still work")).toBeVisible();
    await panel.getByLabel("Your question").fill("hello");
    await page.keyboard.press("Enter");
    await expect(panel.getByText("Your question is still here.")).toBeVisible();
    await context.setOffline(false);
    await expect(page.getByText("You are offline. The labs still work")).toBeHidden();
  });
});
