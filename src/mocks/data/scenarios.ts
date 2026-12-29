import type { SiteLocale } from "@/shared/config/types";
import { href } from "@/shared/config/routes";
import type { SessionResponse } from "@/services/types";
import type {
  AccessMethod,
  Profile,
  PersonalProfile,
  Scenario,
  ProfileNames,
  Destinations,
} from "./types";
export const personalProfiles = [
  "customer",
  "provider",
  "incomplete",
  "pending",
  "suspended",
] as const;
export const loginProfiles = ["auto", ...personalProfiles] as const;
export const profiles = ["guest", "history", ...personalProfiles, "company", "admin"] as const;
const customerName = "Darth Vaider";
export const names: ProfileNames = {
  guest: "",
  history: "",
  customer: customerName,
  incomplete: customerName,
  pending: "Иван Петров",
  provider: "Luke Skywalker",
  suspended: "Anakin Skywalker",
  company: "Adria Rent",
  admin: "Елена Орлова",
};
export const initialTelegramProfiles = [
  "customer",
  "provider",
  "suspended",
] as const satisfies readonly PersonalProfile[];

export function newTelegramName(number: number) {
  return number === 1 ? "Obi-Wan Kenobi" : `Alex #${number}`;
}

export const defaultEmail = "darth@example.com";

function profileStatus(profile: Profile): SessionResponse["provider_state"] {
  switch (profile) {
    case "pending":
    case "suspended":
      return profile;
    case "provider":
      return "approved";
    default:
      return null;
  }
}
export function scenarioMethod(profile: Profile): AccessMethod {
  return profile === "customer" ? "email" : "telegram";
}
export function sessionFor(
  profile: Profile,
  locale: SiteLocale,
  hasGuestHistory = profile === "history",
  method: AccessMethod = scenarioMethod(profile),
): SessionResponse {
  const signedIn = isPersonal(profile);
  const provider = signedIn && profile !== "customer";
  const admin = profile === "admin",
    company = profile === "company";
  const destinations: Destinations = { client: href("account", locale) };
  if (provider)
    destinations.provider = href(profile === "incomplete" ? "profile" : "provider", locale);
  if (company) destinations.company = href("company", locale);
  if (admin) destinations.admin = href("office", locale);
  return {
    client: true,
    admin,
    company,
    provider,
    authenticated: signedIn,
    auth_method: signedIn ? method : null,
    has_guest_history: hasGuestHistory,
    display_name: names[profile],
    provider_state: profileStatus(profile),
    roles: Object.keys(destinations) as SessionResponse["roles"],
    destinations,
  };
}
export function isPersonal(profile: Profile): profile is PersonalProfile {
  return personalProfiles.some((personal) => personal === profile);
}
export const responseModes = ["normal", "empty", "many", "error", "forbidden", "offline"] as const;
export const initial: Scenario = { revision: 0, profile: "guest", mode: "normal", delay: 150 };
export const companies = [
  { id: "demo-rent", name: names.company, city: "Budva" },
  { id: "test-cars", name: "Test Cars", city: "Kotor" },
];
export const bookings = [
  {
    id: "DEMO-01",
    title: "City Compact",
    state: "confirmed",
    start: "2027-05-01",
    end: "2027-05-07",
    total: 24000,
    company: names.company,
  },
];
export const examples = [
  {
    id: "DEMO-101",
    category: "home",
    city: "Budva",
    message: "Собрать шкаф в прихожей",
    status: "received",
  },
  {
    id: "DEMO-102",
    category: "cleaning",
    city: "Kotor",
    message: "Уборка квартиры после ремонта",
    status: "proposal",
  },
  {
    id: "DEMO-103",
    category: "climate",
    city: "Tivat",
    message: "Почистить кондиционер",
    status: "completed",
  },
];
