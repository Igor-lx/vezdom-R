import type { Session } from "@/entities/session";
import type { RegistrationIntent } from "@/services/types";
import type { StyleProps } from "@/shared/styles";

export type DemoAccessFormProps = StyleProps<"form" | "note" | "divider" | "link"> & {
  intent: RegistrationIntent;
  onConfirmed: (session: Session) => void;
};
