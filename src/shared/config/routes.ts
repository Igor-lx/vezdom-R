import { siteRoot } from "./locale";
import type { SiteLocale, PageId } from "./types";

export type { Language, PageId, LanguageProps } from "./types";

export const pages = {
  forCustomers: "",
  forProviders: "partners",
  privacy: "privacy",
  signin: "sign-in",
  account: "account",
  customer: "requests",
  manager: "manager",
  provider: "provider",
  profile: "provider/profile",
  rentals: "car-rental",
  company: "car-rental/company",
  fleet: "car-rental/providers/:company",
  service: "services/:slug",
  office: "_office",
  officeLogin: "_office/sign-in",
  customers: "_office/customers",
  officeRentals: "_office/rentals",
} as const;

export function href(id: PageId, locale: SiteLocale, parameter?: string) {
  const path = pages[id];
  if (path.includes(":") && !parameter) throw Error("Missing route parameter for " + id);
  return (
    siteRoot(locale) +
    (path ? "/" + path.replace(/:\w+/, () => encodeURIComponent(parameter ?? "")) : "")
  );
}
