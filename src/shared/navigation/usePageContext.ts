import { useContext } from "react";
import { useMatches } from "react-router-dom";
import { SiteLocaleContext } from "./useSiteLocale";
import { resolvePageContext } from "./pageContext";

export function usePageContext() {
  const matches = useMatches();
  const locale = useContext(SiteLocaleContext);
  return resolvePageContext(locale ? matches : []);
}
