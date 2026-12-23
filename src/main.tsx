import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { initI18n } from "@/shared/i18n";
import { createRouter } from "@/app/router";
import { Providers } from "@/app/providers/Providers";
import "@/shared/styles/global.scss";

async function boot() {
  await initI18n();
  const tools = __STAND__ ? await import("@/mocks/stand") : undefined;
  await tools?.startMocks();
  const router = createRouter(tools?.Workbench, tools?.SessionControl);
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <Providers>
        <RouterProvider router={router} />
      </Providers>
    </StrictMode>,
  );
}
void boot().catch((error: unknown) => {
  console.error(error);
  document.getElementById("root")!.textContent = __STAND__
    ? "Не удалось запустить VEZDOM. Откройте стенд через localhost или 127.0.0.1 и разрешите Service Worker."
    : "Не удалось запустить VEZDOM.";
});
