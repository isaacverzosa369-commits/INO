import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e-cloud",
  use: { baseURL: "http://127.0.0.1:4180", channel: "chrome", headless: true },
  webServer: {
    command: "node scripts/serve.cjs",
    port: 4180,
    reuseExistingServer: false,
    env: { INO_DIST: "dist-cloud", PORT: "4180" },
  },
  reporter: "list",
});
