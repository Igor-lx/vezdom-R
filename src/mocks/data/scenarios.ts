import { href, type Language } from "@/shared/config/routes";
import type { Session } from "@/services/api";
export const profiles = {
  guest: "Гость",
  history: "Гость с заявками",
  customer: "Заказчик",
  pending: "Исполнитель на проверке",
  provider: "Исполнитель",
  suspended: "Доступ приостановлен",
  multi: "Заказчик и исполнитель",
  company: "Прокатчик",
  admin: "Менеджер",
};
export type Profile = keyof typeof profiles;
const names: Record<Profile, string> = {
  guest: "",
  history: "",
  customer: "Анна Волкова",
  pending: "Иван Петров",
  provider: "Marko Jović",
  suspended: "Олег Смирнов",
  multi: "Александра Константинопольская",
  company: "Demo Rent",
  admin: "Елена Орлова",
};
export function sessionFor(profile: Profile, lang: Language): Session {
  const provider = ["provider", "pending", "suspended", "multi"].includes(profile);
  const admin = profile === "admin",
    company = profile === "company";
  const destinations: Record<string, string> = { client: href("customer", lang) };
  if (provider) destinations.provider = href("provider", lang);
  if (company) destinations.company = href("company", lang);
  if (admin) destinations.admin = href("office", lang);
  return {
    client: true,
    admin,
    company,
    provider,
    authenticated: !["guest", "history", "admin", "company"].includes(profile),
    display_name: names[profile],
    provider_state: provider
      ? profile === "pending" || profile === "suspended"
        ? profile
        : "approved"
      : null,
    roles: Object.keys(destinations) as Session["roles"],
    destinations,
  };
}
export const responseModes = {
  normal: "Обычный ответ",
  empty: "Пустой список",
  many: "Много данных",
  error: "Ошибка 500",
  forbidden: "Доступ запрещён",
  offline: "Нет сети",
};
export type Scenario = { profile: Profile; mode: keyof typeof responseModes; delay: number };
export const initial: Scenario = { profile: "guest", mode: "normal", delay: 150 };
export const companies = [
  { id: "demo-rent", name: "Demo Rent", city: "Budva" },
  { id: "test-cars", name: "Test Cars", city: "Kotor" },
];
export const bookings = [
  {
    id: "DEMO-01",
    title: "Demo Compact",
    state: "confirmed",
    start: "2027-05-01",
    end: "2027-05-07",
    total: 24000,
    company: "Demo Rent",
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
