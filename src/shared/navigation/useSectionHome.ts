import { useLocation, useMatches, useParams } from "react-router-dom";
import { href, isLanguage, languageFromUrl } from "../config/routes";
import { sectionHome, sectionHomes } from "./sections";

export function useSectionHome() {
  const matches = useMatches();
  const location = useLocation();
  const { lang } = useParams();
  // RootLayout renders a 404 for an invalid locale even when the remaining path matches.
  const home =
    lang !== undefined && !isLanguage(lang) ? sectionHomes.customers : sectionHome(matches);
  return href(home, languageFromUrl(location));
}
