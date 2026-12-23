import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: "http://127.0.0.1:4174", channel: "chrome", headless: true },
  webServer: {
    command: "node scripts/serve.cjs",
    port: 4174,
    env: { PORT: "4174" },
    reuseExistingServer: false,
  },
  reporter: "list",
});
