import type { services } from "@/shared/config/services";
import type { PageId } from "@/shared/config/types";
import type { TermKey } from "@/shared/i18n/types";
import type { Session } from "@/entities/session";
import type { StatusTone } from "@/shared/ui";

type PageAnchor = { to: `#${string}`; label: TermKey; disabled?: boolean };
export type AnchorsByPage = Partial<Record<PageId, readonly PageAnchor[]>>;

type ProfileStatus = Exclude<Session["providerStatus"], "absent" | "incomplete">;
type ProfileAction = {
  label: `profile.${ProfileStatus}`;
  tone: StatusTone;
} & ({ kind: "provider.profile.edit"; target: "profile" } | { kind: "manager.contact" });
export type ProfileActions = Record<Session["providerStatus"], ProfileAction | null>;

export type PrimaryAction =
  | { kind: "request.submit"; category?: (typeof services)[number]["category"] }
  | { kind: "provider.become"; target: "signin" | "profile" }
  | ProfileAction
  | null;
