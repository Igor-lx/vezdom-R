import type { services } from "@/shared/config/services";
import type { joinAnchor, requestAnchor } from "@/shared/navigation/anchors";
import type { Session } from "@/entities/session";
import type { StatusTone } from "@/shared/ui";

type ProfileStatus = Exclude<Session["providerStatus"], "absent" | "incomplete">;
export type ProfileAction = {
  label: `profile.${ProfileStatus}`;
  tone: StatusTone;
} & ({ kind: "provider.profile.edit"; target: "profile" } | { kind: "support.contact" });
export type ProfileActions = Record<Session["providerStatus"], ProfileAction | null>;

export type PrimaryAction =
  | { kind: "request.submit"; target: typeof requestAnchor | "accountRequest" }
  | { kind: "request.submit"; category: (typeof services)[number]["category"] }
  | { kind: "provider.become"; target: typeof joinAnchor }
  | ProfileAction
  | null;
