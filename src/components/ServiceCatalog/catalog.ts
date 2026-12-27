import { BriefcaseBusiness, Car, Files, House, MessagesSquare, Truck } from "lucide-react";
import type { CatalogItem } from "./types";

export const sections = {
  home: House,
  housing: Truck,
  auto: Car,
  documents: Files,
  business: BriefcaseBusiness,
  other: MessagesSquare,
} as const;

// Service IDs are their route slugs. Car rental opens its own catalog.
export const catalog = [
  { id: "home-repair", section: "home" },
  { id: "air-conditioning-appliances", section: "home" },
  { id: "cleaning", section: "home" },
  { id: "property-care", section: "home" },
  { id: "rentals", section: "housing" },
  { id: "moving-delivery", section: "housing" },
  { id: "car-service", section: "auto" },
  { id: "car-sale-assistance", section: "auto" },
  { id: "car-rental", section: "auto", page: "rentals", label: "rental" },
  { id: "residence-visas-documents", section: "documents" },
  { id: "business-support", section: "business" },
  { id: "staff-recruitment", section: "business" },
  { id: "other-services", section: "other" },
] as const satisfies readonly CatalogItem[];
