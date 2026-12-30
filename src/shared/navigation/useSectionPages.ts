import { defaultSection, sectionPages } from "./sections";
import { usePageContext } from "./usePageContext";

export function useSectionPages() {
  const { section } = usePageContext();
  return sectionPages[section ?? defaultSection];
}
