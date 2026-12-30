import {
  ClipboardPenLine,
  Handshake,
  MapPin,
  MessagesSquare,
  SearchCheck,
  Wallet,
} from "lucide-react";
import type { HeroContent } from "@/components/ServiceHero/types";
import type { IllustratedItem } from "@/components/showcase.types";
import photo from "./hero.webp";
import smallPhoto from "./hero-sm.webp";

export const hero: HeroContent = {
  title: "partners.title",
  lead: "partners.lead",
  photo,
  smallPhoto,
  alt: "partners.photo",
};

export const steps = [
  { title: "partners.profile", description: "partners.profile.text", icon: ClipboardPenLine },
  { title: "partners.terms", description: "partners.terms.text", icon: MessagesSquare },
  { title: "partners.order", description: "partners.order.text", icon: Handshake },
] as const satisfies readonly IllustratedItem[];

const details = [
  { title: "partners.match", description: "partners.match.text", icon: SearchCheck },
  { title: "partners.area", description: "partners.area.text", icon: MapPin },
  { title: "partners.fee", description: "partners.fee.text", icon: Wallet },
] as const satisfies readonly IllustratedItem[];

export const about = { title: "partners.about", intro: "partners.intro", details } as const;
export const topics = ["partners.requests", "partners.fee", "partners.cities"] as const;
