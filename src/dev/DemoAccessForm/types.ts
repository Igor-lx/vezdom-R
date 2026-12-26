import type { AccessMethodsProps, DialogFrame } from "@/features/session/types";
import type { TelegramAccount, TelegramChoice, DemoLogin } from "@/mocks/data/types";
import type { StyleProps } from "@/shared/styles";
import type { Session } from "@/entities/session";
import type { RegistrationIntent } from "@/services/types";

export type DemoAccessFormProps = Pick<AccessMethodsProps, "afterSubmit" | "classNames"> & {
  confirm: (login: DemoLogin) => void;
};
export type TelegramPickerProps = StyleProps<
  "root" | "list" | "hint" | "choice" | "avatar" | "name" | "current" | "divider"
> & {
  accounts: readonly TelegramAccount[];
  onClose: () => void;
  onSelect: (account: TelegramChoice) => void;
};
export type DemoAccessDialogProps = DialogFrame & {
  onConfirmed: (intent: RegistrationIntent, session: Session) => void;
};
