import { setupWorker } from "msw/browser";
import { setApiFetch } from "@/services/http";
import type { WorkerRecovery } from "./types";
import { handlers } from "./handlers";

const workerUrl = "/mockServiceWorker.js";

// MSW 2 keeps its active client IDs in worker memory. Rejoin the running worker
// without stopping it (stop can unregister it in the last open tab).
function activate(worker: ServiceWorker) {
  return new Promise<void>((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      cleanup();
      reject(new Error("Mock service worker did not respond"));
    }, 3000);
    function cleanup() {
      window.clearTimeout(timeout);
      navigator.serviceWorker.removeEventListener("message", confirm);
    }
    function confirm(event: MessageEvent) {
      if (event.source === worker && event.data?.type === "MOCKING_ENABLED") {
        cleanup();
        resolve();
      }
    }
    navigator.serviceWorker.addEventListener("message", confirm);
    worker.postMessage("MOCK_ACTIVATE");
  });
}

let recovery: WorkerRecovery;
const mockFetch: typeof fetch = async (input, init) => {
  if (recovery) await recovery;
  const response = await fetch(input, init);
  const worker = navigator.serviceWorker?.controller;
  if (!worker || worker.scriptURL !== new URL(workerUrl, location.origin).href) return response;

  // Vite serves the SPA for an unhandled read and 404 for an unhandled write.
  const contentType = response.headers.get("content-type");
  const fallback = response.status === 200 && contentType?.startsWith("text/html");
  const missing = response.status === 404 && !contentType;
  if (!fallback && !missing) return response;
  recovery ??= activate(worker).finally(() => {
    recovery = undefined;
  });
  await recovery;
  // Retry a read once. Never submit a mutation twice.
  const method = init?.method ?? (input instanceof Request ? input.method : "GET");
  return method === "GET" ? fetch(input, init) : response;
};

export async function startMocks() {
  const worker = setupWorker(...handlers);
  await worker.start({
    quiet: true,
    onUnhandledRequest: "bypass",
    serviceWorker: { url: workerUrl },
  });
  setApiFetch(mockFetch);
  if (import.meta.hot) import.meta.hot.dispose(() => worker.stop());
}
