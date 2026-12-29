import "./shared/styles/global.scss";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AppError } from "./app/AppError";
import App from "./app/App";
import { defaultLocale, localeFromUrl } from "./shared/config/locale";
import { UI_TEXT_SELECTION_ENABLED } from "./shared/config/tuning/controls";
import { initI18n } from "./shared/i18n";

const container = document.getElementById("root");
if (!container) throw new Error("Missing #root");

document.documentElement.toggleAttribute("data-lock-ui-selection", !UI_TEXT_SELECTION_ENABLED);
const root = createRoot(container);

async function start() {
  await initI18n((localeFromUrl(window.location.pathname) ?? defaultLocale).lang);
  if (__DEV_TOOLS__) {
    const { startMocks } = await import("./mocks/browser");
    await startMocks();
  }

  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void start().catch((error: unknown) => {
  console.error(error);
  root.render(<AppError />);
});
