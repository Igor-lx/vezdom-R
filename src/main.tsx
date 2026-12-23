import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./app/App";
import { initI18n } from "./shared/i18n";
import "./shared/styles/global.scss";

const container = document.getElementById("root");
if (!container) throw new Error("Missing #root");

const root = createRoot(container);

async function start() {
  await initI18n();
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
  root.render(<p role="alert">Не удалось запустить VEZDOM.</p>);
});
