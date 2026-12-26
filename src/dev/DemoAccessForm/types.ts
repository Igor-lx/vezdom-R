import type { AccessMethodsProps, DialogFrame } from "@/features/session/types";
import type { Session } from "@/entities/session";
import type { RegistrationIntent } from "@/services/types";

export type DemoAccessFormProps = Pick<AccessMethodsProps, "afterSubmit" | "classNames"> & {
  intent: RegistrationIntent;
  onConfirmed: (session: Session) => void;
};
export type DemoAccessDialogProps = DialogFrame & {
  onConfirmed: (intent: RegistrationIntent, session: Session) => void;
};
