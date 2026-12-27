import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { documentStatus } from "./vite/documentStatus.ts";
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
  const devTools = mode === "demo" || (command === "serve" && !isPreview && mode === "development");
  return {
    plugins: [react(), devTools && mockWorker(), documentStatus(devTools)],
    define: { __DEV_TOOLS__: JSON.stringify(devTools) },
    resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
    server: { host: "127.0.0.1", port: 5173, strictPort: true },
    preview: { host: "127.0.0.1", port: 4173, strictPort: true },
    build: { outDir: mode === "demo" ? "dist-demo" : "dist" },
  };
});
