import { showcaseSections } from "../config/routes";
import type { AnchorsByPage, PageContext } from "./types";

const howItWorks = { to: `#${showcaseSections.how}`, label: "how" } as const;
const services = { to: `#${showcaseSections.services}`, label: "services" } as const;
const about = { to: `#${showcaseSections.about}`, label: "about" } as const;
export const requestAnchor = `#${showcaseSections.request}` as const;
export const joinAnchor = `#${showcaseSections.join}` as const;
const questions = { to: `#${showcaseSections.questions}`, label: "questions" } as const;
const noAnchors = [] as const;
const anchorsByPage: AnchorsByPage = {
  forCustomers: [howItWorks, services, about, questions],
  forProviders: [howItWorks, about, questions],
};

export function pageAnchors(id: PageContext["id"]) {
  return (id && anchorsByPage[id]) ?? noAnchors;
}

// Primary links sit outside the navigation list.
export function isPageAnchor(id: PageContext["id"], hash: string) {
  return (
    (id === "forCustomers" && hash === requestAnchor) ||
    (id === "forProviders" && hash === joinAnchor) ||
    pageAnchors(id).some((link) => link.to === hash)
  );
}
