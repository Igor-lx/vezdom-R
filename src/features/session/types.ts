import type { ComponentType, ReactNode, Ref } from "react";
import type { LogoutScope, SessionSelection } from "@/entities/session";
import type { EmailCodeReceipt, RegistrationIntent } from "@/services/types";
import type { UseFormRegisterReturn } from "react-hook-form";
import type { StyleProps } from "@/shared/styles";
import type { ButtonProps } from "@/shared/ui";

type SessionStyles = StyleProps<
  "root" | "action" | "retry" | "secondary" | "nameSlot" | "name" | "switchIcon" | "waiting"
>;

export type GuestControls = { kind: "guest"; onSignIn: () => void; onRegister: () => void };
export type GuestAccess = Record<RegistrationIntent, GuestControls> | null;
export type AccessPromptProps = StyleProps<"access" | "accessLink"> & {
  intent: RegistrationIntent;
};
export type ProviderButtonProps = Pick<ButtonProps, "className" | "classNames">;
export type SessionControls =
  | GuestControls
  | { kind: "loading" }
  | { kind: "error"; onRetry: () => void }
  | {
      kind: "signedIn";
      name: string;
      onSignOut: () => void;
      onSwitchAccount?: () => void;
      pending: boolean;
      failed: boolean;
    };
export type SessionButtonsProps = { staticNameRef?: Ref<HTMLSpanElement> };
export type SessionActionsProps = SessionControls &
  SessionButtonsProps &
  SessionStyles & { actionRef?: Ref<HTMLButtonElement> };
export type SessionActionsValue = SessionActionsProps | null;

export type SessionAction = {
  label: "signin" | "logout" | "retryLogout" | "retry" | "loading";
  onClick?: () => void;
  loading?: boolean;
  retry?: boolean;
  opensDialog?: boolean;
};
export type SignedInSession = {
  scope: LogoutScope;
  name: string;
  canSwitchTelegram: boolean;
  revision?: number;
};
export type ActiveSession = SignedInSession | null;
export type SelectedSession = SessionSelection<ActiveSession>;
export type RequestFocus = () => void;
export type LogoutAction = {
  isPending: boolean;
  isError: boolean;
};
export type AccessMode = "signIn" | "register";
export type AccessSource = "standard" | "join" | "switchAccount";
export type DialogMode =
  | { kind: AccessMode; intent: RegistrationIntent }
  | { kind: "switchTelegram"; revision: number }
  | null;
type DialogStyles = StyleProps<"dialog" | "signIn" | "hint" | "option" | "description">;
export type DialogFrame = DialogStyles & {
  mode: AccessMode | "switchTelegram";
  initialIntent?: RegistrationIntent;
  onClose: () => void;
};
type RegistrationContent = { options: ReactNode; hint: ReactNode };
export type AccessDialogProps = DialogFrame & {
  loadFailed?: boolean;
  children?: (intent: RegistrationIntent, registration?: RegistrationContent) => ReactNode;
};
type AccessRenderer = { dialog?: ComponentType<DialogFrame> };
export type PageAccessProps = DialogFrame & AccessRenderer;
export type SessionControlProps = SessionStyles &
  DialogStyles &
  AccessRenderer & { children: ReactNode };

export type AccessFields = { email: string; code: string };
type VerificationStyles = StyleProps<
  | "delivery"
  | "address"
  | "changeEmail"
  | "input"
  | "field"
  | "help"
  | "resend"
  | "timer"
  | "failure"
>;
export type CodeDelivery = EmailCodeReceipt & { email: string; resent: boolean };
export type ActiveDelivery = CodeDelivery | null;
export type ResendCodeProps = StyleProps<"resend" | "timer"> & {
  resendAt: number;
  pending: boolean;
  onResend: () => void;
};
export type EmailCodeStepProps = VerificationStyles & {
  delivery: CodeDelivery;
  field: UseFormRegisterReturn<"code">;
  error?: string;
  submitLabel: string;
  pending: boolean;
  failed: boolean;
  onChangeEmail: () => void;
  onResend: () => void;
};
export type AccessMethodsProps = StyleProps<
  "form" | "telegram" | "divider" | "afterSubmit" | "link"
> &
  VerificationStyles & {
    registration?: RegistrationContent;
    defaultEmail?: string;
    onTelegram: () => void;
    onRequestCode: (email: string) => Promise<EmailCodeReceipt>;
    onEmail: (fields: AccessFields) => boolean;
  };
