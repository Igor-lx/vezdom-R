import {
  BriefcaseBusiness,
  Car,
  Files,
  House,
  MessagesSquare,
  Truck,
  UsersRound,
} from "lucide-react";
import type { CatalogItem, CatalogSection } from "./types";
import { icons } from "./icons";

export const sections = {
  home: House,
  housing: Truck,
  auto: Car,
  documents: Files,
  business: BriefcaseBusiness,
  specialists: UsersRound,
  other: MessagesSquare,
} as const;

// Один массив — один ряд. Раздел занимает по одной колонке на карточку.
export const catalogRows = [
  ["home"],
  ["housing"],
  ["auto"],
  ["business", "documents"],
  ["specialists"],
  ["other"],
] as const satisfies readonly (readonly CatalogSection[])[];

// Service IDs are their route slugs. Car rental opens its own catalog.
export const catalog = [
  { id: "home-repair", section: "home" },
  { id: "air-conditioning-appliances", section: "home" },
  { id: "cleaning", section: "home" },
  { id: "rentals", section: "housing" },
  { id: "property-care", section: "housing" },
  { id: "moving-delivery", section: "housing" },
  { id: "car-service", section: "auto" },
  { id: "car-sale-assistance", section: "auto" },
  {
    id: "car-rental",
    icon: icons["car-rental"],
    section: "auto",
    page: "rentals",
    label: "rental",
    description: "catalog.car-rental",
  },
  { id: "residence-visas-documents", section: "documents" },
  { id: "business-support", section: "business" },
  { id: "staff-recruitment", section: "business" },
  { id: "tailoring", section: "specialists" },
  { id: "tutoring", section: "specialists" },
  { id: "nanny", section: "specialists" },
  { id: "other-services", section: "other" },
] as const satisfies readonly CatalogItem[];
