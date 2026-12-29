import type { DialogFrame } from "@/features/session/types";
import type { TelegramAccount, TelegramChoice } from "@/mocks/data/types";
import type { StyleProps } from "@/shared/styles";
import type { Session } from "@/entities/session";
import type { RegistrationIntent } from "@/services/types";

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
