import type { SectionHandle, SectionHomes, SectionMatch } from "./types";

export const sectionHomes = {
  customers: "forCustomers",
  providers: "forProviders",
} as const satisfies SectionHomes;

function hasSection(handle: unknown): handle is SectionHandle {
  return (
    typeof handle === "object" &&
    handle !== null &&
    "section" in handle &&
    typeof handle.section === "string" &&
    Object.hasOwn(sectionHomes, handle.section)
  );
}

// The nearest section owns its whole subtree. Unscoped pages keep the site home.
export function sectionHome(matches: readonly SectionMatch[]) {
  for (let index = matches.length - 1; index >= 0; index--) {
    const handle = matches[index]?.handle;
    if (hasSection(handle)) return sectionHomes[handle.section];
  }
  return sectionHomes.customers;
}
