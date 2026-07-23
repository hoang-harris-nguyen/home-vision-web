import { defineConfig, devices } from "playwright/test";

const webOrigin =
  process.env.HOME_VISION_E2E_ORIGIN ?? "http://localhost:3200";
const webPort = new URL(webOrigin).port || "3200";

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.spec.ts",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: webOrigin,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "desktop-chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile-chromium",
      use: { ...devices["Pixel 7"] },
    },
  ],
  webServer: {
    command: `pnpm dev --port ${webPort}`,
    url: webOrigin,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
