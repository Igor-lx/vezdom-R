import { useContext } from "react";
import { useMatches } from "react-router-dom";
import { href } from "../config/routes";
import { defaultLocale } from "../config/locale";
import { SiteLocaleContext } from "./useSiteLocale";
import { sectionHome, sectionHomes } from "./sections";

export function useSectionHome() {
  const matches = useMatches();
  const locale = useContext(SiteLocaleContext);
  return href(locale ? sectionHome(matches) : sectionHomes.customers, locale ?? defaultLocale);
}
