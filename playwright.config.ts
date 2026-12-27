import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.PORT ?? 3210);

/** `unit` needs no server. `desktop` and `mobile` drive a production build. */
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  workers: process.env.CI ? 2 : 3,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: { baseURL: `http://localhost:${port}`, trace: "retain-on-failure", actionTimeout: 10_000 },
  projects: [
    { name: "unit", testMatch: "unit/**/*.spec.ts" },
    { name: "desktop", testMatch: "e2e/**/*.spec.ts", testIgnore: "**/*.mobile.spec.ts", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
    { name: "mobile", testMatch: "e2e/**/*.mobile.spec.ts", use: { ...devices["Pixel 7"] } },
  ],
  webServer: process.env.NO_SERVER
    ? undefined
    : {
        command: `npx next start -p ${port}`,
        url: `http://localhost:${port}`,
        reuseExistingServer: !process.env.CI,
        // The suite never spends real model quota: it runs with no key, which is also a state the site must handle.
        env: { GEMINI_API_KEY: "", CHAT_RATE_LIMIT_PER_MINUTE: "1000", CHAT_RATE_LIMIT_PER_HOUR: "5000", CHAT_GLOBAL_LIMIT_PER_HOUR: "9000" },
      },
});
