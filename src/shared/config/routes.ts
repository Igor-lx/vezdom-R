import { languages } from "../i18n/glossary";
import type {
  Language,
  SitePage,
  OfficePage,
  PageId,
  RouteLocation,
  LocalizableLocation,
} from "./types";

export { languages };
export type { Language, PageId, LanguageProps } from "./types";
export const isLanguage = (input: unknown): input is Language =>
  typeof input === "string" && Object.hasOwn(languages, input);

const officePath = /^\/_office(?:\/|$)/;
export function languageFromUrl({ pathname, search }: RouteLocation): Language {
  const code = officePath.test(pathname)
    ? new URLSearchParams(search).get("lang")
    : pathname.split("/")[1];
  return isLanguage(code) ? code : "ru";
}

export const pages = {
  forCustomers: "",
  forProviders: "partners",
  privacy: "privacy",
  signin: "sign-in",
  customer: "requests",
  manager: "manager",
  provider: "provider",
  profile: "provider/profile",
  rentals: "car-rental",
  company: "car-rental/company",
  fleet: "car-rental/providers/:company",
  service: "services/:slug",
} as const;
export const officePages = {
  office: "/_office",
  officeLogin: "/_office/sign-in",
  customers: "/_office/customers",
  officeRentals: "/_office/rentals",
} as const;

export function href(id: PageId, lang: Language, parameter?: string) {
  if (Object.hasOwn(officePages, id)) return officePages[id as OfficePage] + "?lang=" + lang;
  const path = pages[id as SitePage];
  if (path.includes(":") && !parameter) throw Error("Missing route parameter for " + id);
  return (
    "/" + lang + (path ? "/" + path.replace(/:\w+/, () => encodeURIComponent(parameter ?? "")) : "")
  );
}
export function localize(url: LocalizableLocation, lang: Language) {
  const query = new URLSearchParams(url.search);
  if (officePath.test(url.pathname)) query.set("lang", lang);
  const pathname = url.pathname.replace(/^\/(ru|en|me)(?=\/|$)/, "/" + lang);
  return pathname + (query.size ? "?" + query.toString() : "") + url.hash;
}
