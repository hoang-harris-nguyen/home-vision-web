import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: "jsdom",
    exclude: [
      "**/*.integration.test.ts",
      "scripts/generate-api.test.mjs",
      "scripts/next-structure.test.mjs",
      "scripts/phase5a-ai-smoke.test.mjs",
      "e2e/**",
      "integration-e2e/**",
      "**/node_modules/**",
    ],
  },
});
