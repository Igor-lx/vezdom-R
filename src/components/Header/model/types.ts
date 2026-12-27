import type { services } from "@/shared/config/services";
import type { PageId } from "@/shared/config/types";
import type { TermKey } from "@/shared/i18n/types";

type PageAnchor = { to: `#${string}`; label: TermKey; disabled?: boolean };
export type AnchorsByPage = Partial<Record<PageId, readonly PageAnchor[]>>;

export type PrimaryAction =
  | { kind: "request.submit"; category?: (typeof services)[number]["category"] }
  | { kind: "provider.become"; target: "signin" | "profile" }
  | { kind: "provider.profile.edit"; target: "profile" }
  | null;
