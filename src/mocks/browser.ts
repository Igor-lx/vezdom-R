import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";
export async function startMocks() {
  const worker = setupWorker(...handlers);
  await worker.start({
    quiet: true,
    onUnhandledRequest: "bypass",
    serviceWorker: { url: "/mockServiceWorker.js" },
  });
  if (import.meta.hot) import.meta.hot.dispose(() => worker.stop());
}
