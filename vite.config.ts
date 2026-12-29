import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { documentStatus } from "./vite/documentStatus.ts";
import {
  devServer,
  e2eServer,
  e2eCacheDir,
  previewServer,
} from "./src/shared/config/tooling/server.ts";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

// Serve the worker shipped by the installed version of MSW, only in development and demo builds.
function mockWorker(): Plugin {
  const require = createRequire(import.meta.url);
  const worker = readFileSync(require.resolve("msw/mockServiceWorker.js"));
  return {
    name: "vezdom:mock-worker",
    configureServer(server) {
      server.middlewares.use("/mockServiceWorker.js", (_req, res) => {
        res.setHeader("Content-Type", "application/javascript");
        res.setHeader("Cache-Control", "no-store");
        res.end(worker);
      });
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "mockServiceWorker.js", source: worker });
    },
  };
}

export default defineConfig(({ command, mode, isPreview }) => {
  const serving = command === "serve" && !isPreview;
  const e2e = serving && mode === "e2e";
  const devTools = mode === "demo" || e2e || (serving && mode === "development");
  return {
    plugins: [react(), devTools && mockWorker(), documentStatus(devTools)],
    define: { __DEV_TOOLS__: JSON.stringify(devTools) },
    resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
    server: e2e ? e2eServer : devServer,
    cacheDir: e2e ? e2eCacheDir : undefined,
    preview: previewServer,
    build: { outDir: mode === "demo" ? "dist-demo" : "dist" },
  };
});
