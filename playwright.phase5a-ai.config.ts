import { defineConfig, devices } from "playwright/test";

const webOrigin =
  process.env.PROJECTS_REAL_WEB_ORIGIN ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./integration-e2e",
  testMatch: [
    "project-phase5a-ai.real.spec.ts",
    "project-phase3.real.spec.ts",
  ],
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 240_000,
  reporter: "list",
  use: {
    baseURL: webOrigin,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "desktop-chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
