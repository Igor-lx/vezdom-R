import { defineConfig } from "@playwright/test";
import { devServer } from "./src/shared/config/tooling/server";

const baseURL = `http://${devServer.host}:${devServer.port}`;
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
