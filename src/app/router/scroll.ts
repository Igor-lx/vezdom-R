import { matchRoutes, type RouteObject } from "react-router-dom";
import { storageKeys } from "@/shared/config/runtime/storage";
import { isPageAnchor } from "@/shared/navigation/anchors";
import { isPageId } from "@/shared/navigation/pageContext";

// Run before the router reads the initial address and ScrollRestoration loads its cache.
export function preparePageScroll(routes: RouteObject[]) {
  const [navigation] = performance.getEntriesByType("navigation");
  if (!navigation || !("type" in navigation) || navigation.type === "back_forward") return;

  const { history, location } = window;
  history.scrollRestoration = "manual";
  if (navigation.type === "reload" && location.hash) {
    const id = matchRoutes(routes, location)?.at(-1)?.route.id;
    if (id && isPageId(id) && isPageAnchor(id, location.hash)) {
      history.replaceState(history.state, "", location.pathname + location.search);
    }
  }

  // Keep the rest of the history intact, including Back after a reload.
  try {
    const saved = sessionStorage.getItem(storageKeys.scrollPositions);
    if (!saved) return;
    const positions = JSON.parse(saved);
    delete positions[history.state?.key ?? "default"];
    sessionStorage.setItem(storageKeys.scrollPositions, JSON.stringify(positions));
  } catch {
    // Storage may be disabled in the browser.
  }
}
