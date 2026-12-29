import { defineConfig } from "@playwright/test";
import { e2eServer } from "./src/shared/config/tooling/server";

const baseURL = `http://${e2eServer.host}:${e2eServer.port}`;
export default defineConfig({
  testDir: "e2e",
  use: { baseURL, trace: "retain-on-failure" },
  webServer: {
    command: "npm run dev:e2e",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 60000,
  },
});
