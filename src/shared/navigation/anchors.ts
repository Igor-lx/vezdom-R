import { showcaseSections } from "../config/routes";
import type { AnchorsByPage, PageContext } from "./types";

// Remove disabled on each page once the section with the matching id exists.
const howItWorks = { to: `#${showcaseSections.how}`, label: "how" } as const;
const services = { to: `#${showcaseSections.services}`, label: "services" } as const;
const about = { to: `#${showcaseSections.about}`, label: "about" } as const;
const questions = { to: `#${showcaseSections.questions}`, label: "questions" } as const;
const noAnchors = [] as const;
const anchorsByPage: AnchorsByPage = {
  forCustomers: [howItWorks, services, about, questions],
  forProviders: [{ ...howItWorks, disabled: true }],
};

export function pageAnchors(id: PageContext["id"]) {
  return (id && anchorsByPage[id]) ?? noAnchors;
}
