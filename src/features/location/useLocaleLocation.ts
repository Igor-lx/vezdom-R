import { useLocation } from "react-router-dom";
import { isPageAnchor } from "@/shared/navigation/anchors";
import { usePageContext } from "@/shared/navigation/usePageContext";

export function useLocaleLocation() {
  const { pathname, search, hash } = useLocation();
  const { id } = usePageContext();
  // ScrollRestoration follows an anchor before it checks preventScrollReset.
  // A locale switch must not replay a previous section jump.
  return { pathname, search, hash: isPageAnchor(id, hash) ? "" : hash };
}
