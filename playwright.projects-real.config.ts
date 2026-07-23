import { defineConfig, devices } from "playwright/test";

const webOrigin =
  process.env.PROJECTS_REAL_WEB_ORIGIN ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./integration-e2e",
  testMatch: "*.real.spec.ts",
  testIgnore: "project-phase5a-ai.real.spec.ts",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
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
});
