import "./shared/styles/global.scss";
import { StrictMode } from "react";
import { preload } from "react-dom";
import { createRoot } from "react-dom/client";
import { AppError } from "./app/AppError";
import App from "./app/App";
import { countries } from "./shared/config/countries";
import { defaultLocale, localeFromUrl, pagePath } from "./shared/config/locale";
import { cityNames } from "./shared/i18n/glossary";
import { UI_TEXT_SELECTION_ENABLED } from "./shared/config/tuning/controls";
import { initI18n } from "./shared/i18n";

const container = document.getElementById("root");
if (!container) throw new Error("Missing #root");

document.documentElement.toggleAttribute("data-lock-ui-selection", !UI_TEXT_SELECTION_ENABLED);
const root = createRoot(container);

async function start() {
  const { pathname } = window.location;
  const { lang, country } = localeFromUrl(pathname) ?? defaultLocale;
  // The storefront form can include Latin Extended city names such as Bečići.
  const needsCityAlphabet =
    /^\/?$/.test(pagePath(pathname)) &&
    countries[country].cityExamples.some((key) => /[\u0100-\u024f]/u.test(cityNames[key][lang]));
  if (lang === "me" || needsCityAlphabet) {
    const latinExt = new URL("./shared/styles/fonts/manrope-latin-ext.woff2", import.meta.url);
    preload(latinExt.href, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  }
  await initI18n(lang);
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
