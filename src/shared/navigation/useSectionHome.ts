import { href } from "../config/routes";
import { usePageContext } from "./usePageContext";
import { useSiteLocale } from "./useSiteLocale";

export function useSectionHome() {
  return href(usePageContext().home, useSiteLocale());
}
