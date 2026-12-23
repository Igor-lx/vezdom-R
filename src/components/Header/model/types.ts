import type { services } from "@/shared/config/services";

export type PrimaryAction =
  | { kind: "request.submit"; category?: (typeof services)[number]["category"] }
  | { kind: "provider.become"; target: "signin" | "profile" }
  | null;
