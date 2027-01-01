import type { services } from "@/shared/config/services";
import type { ProfileAction } from "@/components/ProfileHelp/types";

export type PrimaryAction =
  | { kind: "request.submit"; requiresLogin: true }
  | { kind: "request.submit"; target: "accountRequest" }
  | { kind: "request.submit"; category: (typeof services)[number]["category"] }
  | { kind: "provider.become" }
  | ProfileAction
  | null;
