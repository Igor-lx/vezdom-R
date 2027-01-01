import type { StyleProps } from "@/shared/styles";
import type { Session } from "@/entities/session";
import type { StatusTone } from "@/shared/ui";

type ProfileStatus = Exclude<Session["providerStatus"], "absent" | "incomplete">;
export type ProfileAction = {
  label: `profile.${ProfileStatus}`;
  tone: StatusTone;
} & ({ kind: "provider.profile.edit"; target: "profile" } | { kind: "support.contact" });
export type ProfileActions = Record<Session["providerStatus"], ProfileAction | null>;

export type ProfileHelpProps = StyleProps<
  "root" | "content" | "list" | "description" | "help" | "support"
> & {
  suspendedOnly?: boolean;
  onClose: () => void;
};
