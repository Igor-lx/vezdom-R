import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:5173";
export default defineConfig({
  testDir: "e2e",
  use: { baseURL, trace: "retain-on-failure" },
  webServer: {
    command: "npm run dev:headless",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 60000,
  },
});
