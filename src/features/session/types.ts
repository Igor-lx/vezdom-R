import type { ComponentType, ReactNode, Ref } from "react";
import type { LogoutScope, SessionSelection } from "@/entities/session";
import type {
  AccessOperation,
  EmailCodeReceipt,
  RegistrationIntent,
  VerifiedIdentity,
  VerificationResult,
} from "@/services/types";
import type { UseFormRegisterReturn } from "react-hook-form";
import type { StyleProps } from "@/shared/styles";
import type { ButtonProps } from "@/shared/ui";

type SessionStyles = StyleProps<
  "root" | "action" | "retry" | "secondary" | "nameSlot" | "name" | "switchIcon" | "waiting"
>;

export type GuestControls = { kind: "guest"; onSignIn: () => void; onRegister: () => void };
export type GuestAccess =
  (Record<RegistrationIntent, GuestControls> & { onRequest: VoidFunction }) | null;
export type AccessPromptProps = StyleProps<"access" | "accessLink"> & {
  intent: RegistrationIntent;
  reserveSpace?: boolean;
};
export type ProviderButtonProps = Pick<ButtonProps, "className" | "classNames"> & {
  showFailure?: boolean;
  errorClassName?: string;
};
export type ProviderOperation = "becomeProvider" | "submitProviderProfile";
export type ProviderScope = { revision: number; owner: string };
export type ActiveProviderScope = ProviderScope | null;
export type OpenProviderConfirmation = (customer: ProviderScope) => void;
export type ProviderConfirmationValue = OpenProviderConfirmation | null;
export type ProviderJoinDialogProps = StyleProps<
  "root" | "identity" | "copy" | "actions" | "cancel"
> & {
  customer: ProviderScope;
  onClose: VoidFunction;
};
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
  revision: number;
};
export type ActiveSession = SignedInSession | null;
export type SelectedSession = SessionSelection<ActiveSession>;
export type RequestFocus = () => void;
export type LogoutAction = {
  isPending: boolean;
  isError: boolean;
};
export type AccessMode = AccessOperation;
export type AccessSource = "standard" | "join" | "request" | "switchAccount";
export type AccessReturnPages = Record<AccessSource, "accountRequest" | "forCustomers" | null>;
export type DialogMode =
  | { kind: AccessMode; intent: RegistrationIntent; source: AccessSource }
  | { kind: "switchTelegram"; revision: number }
  | { kind: "confirmProvider"; customer: ProviderScope }
  | null;
type DialogStyles = StyleProps<"dialog" | "heading" | "signIn" | "hint" | "picker">;
export type DialogFrame = DialogStyles & {
  mode: AccessMode | "switchTelegram";
  initialIntent?: RegistrationIntent;
  source?: AccessSource;
  onClose: () => void;
};
export type ProviderOptionProps = StyleProps<"root" | "control" | "label" | "title" | "hint"> & {
  checked: boolean;
  onChange: (checked: boolean) => void;
  source?: AccessSource;
};
export type AccessDialogProps = DialogFrame & {
  loadFailed?: boolean;
  accountMissing?: boolean;
  children?: ReactNode;
};
export type AccessFlowProps = DialogFrame & {
  defaultEmail: string;
  onTelegram: () => VerificationResult;
  onEmail: (fields: AccessFields) => VerificationResult;
  onRequestCode: (email: string) => Promise<EmailCodeReceipt>;
  onSuccess: (intent: RegistrationIntent) => void;
  renderPicker: (onSelect: (identity: VerificationResult) => void) => ReactNode;
};
export type AccessState = {
  mode: DialogFrame["mode"];
  intent: RegistrationIntent;
  email: string;
  pending: VerificationResult;
  expired: boolean;
};
export type AccessEvent =
  | { type: "register" }
  | { type: "role"; intent: RegistrationIntent }
  | { type: "missing"; identity: VerifiedIdentity }
  | { type: "back"; intent: RegistrationIntent }
  | { type: "expired"; intent: RegistrationIntent };
export type RegistrationAgreementProps = StyleProps<"acceptance" | "lead" | "ending" | "link"> & {
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
};
export type RegistrationCompletionProps = StyleProps<
  "root" | "invitation" | "identity" | "actions" | "back"
> & {
  switchingAccount: boolean;
  identity: VerifiedIdentity;
  roleChoice: ReactNode;
  onSubmit: VoidFunction;
  onBack: VoidFunction;
};
type AccessRenderer = { dialog?: ComponentType<DialogFrame> };
export type PageAccessProps = DialogStyles &
  AccessRenderer & {
    action: NonNullable<DialogMode>;
    onClose: VoidFunction;
  };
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
  "form" | "telegram" | "divider" | "switchMode" | "switchAction"
> &
  VerificationStyles & {
    mode: AccessMode;
    children?: ReactNode;
    defaultEmail?: string;
    onRegister?: VoidFunction;
    onTelegram: () => void;
    onRequestCode: (email: string) => Promise<EmailCodeReceipt>;
    onEmail: (fields: AccessFields) => boolean;
  };
