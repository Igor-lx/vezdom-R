import type { Language } from "../types";

// Публичный адрес для canonical и hreflang, без пути и параметров.
export const SITE_ORIGIN = "https://vezdom.com";

// Ключ маршрута me не является двухбуквенным языковым кодом для hreflang.
export const searchLanguages = ["ru", "en"] as const satisfies readonly Language[];
