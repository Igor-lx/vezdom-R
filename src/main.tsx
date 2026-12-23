import "./shared/styles/global.scss";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AppError } from "./app/AppError";
import App from "./app/App";
import { languageFromUrl } from "./shared/config/routes";
import { initI18n } from "./shared/i18n";

const container = document.getElementById("root");
if (!container) throw new Error("Missing #root");

const root = createRoot(container);

async function start() {
  await initI18n(languageFromUrl(window.location));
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
