import { createContext, useContext } from "react";
import type { ResolvedLocale } from "../config/types";
import { defaultLocale } from "../config/locale";

// Null means an invalid URL. Error pages use the default locale for recovery links.
export const SiteLocaleContext = createContext<ResolvedLocale>(null);
export function useSiteLocale() {
  return useContext(SiteLocaleContext) ?? defaultLocale;
}
