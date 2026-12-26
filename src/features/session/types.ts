import type { ReactNode, Ref } from "react";
import type { LogoutScope, SessionSelection } from "@/entities/session";
import type { RegistrationIntent } from "@/services/types";
import type { StyleProps } from "@/shared/styles";

type SessionStyles = StyleProps<
  "root" | "action" | "retry" | "register" | "name" | "switchAccount" | "switchIcon"
>;

export type GuestControls = { kind: "guest"; onSignIn: () => void; onRegister: () => void };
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
export type SessionActionsProps = SessionControls &
  SessionStyles & { actionRef?: Ref<HTMLButtonElement> };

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
export type DialogMode = { kind: AccessMode } | { kind: "switchTelegram"; revision: number } | null;
type DialogStyles = StyleProps<"dialog" | "hint" | "option" | "description">;
export type DialogFrame = DialogStyles & {
  mode: AccessMode | "switchTelegram";
  onClose: () => void;
};
export type AccessDialogProps = DialogFrame & {
  loadFailed?: boolean;
  children?: (intent: RegistrationIntent, afterSubmit: ReactNode) => ReactNode;
};
type AccessRenderer = { children?: (props: DialogFrame) => ReactNode };
export type PageAccessProps = DialogFrame & AccessRenderer;
export type SessionControlProps = SessionStyles &
  DialogStyles &
  AccessRenderer & { onSignedOut?: () => void };

export type AccessStep = "email" | "code" | "editEmail";
export type AccessFields = { email: string; code: string };
export type AccessMethodsProps = StyleProps<"form" | "divider" | "afterSubmit" | "link"> & {
  afterSubmit?: ReactNode;
  defaultEmail?: string;
  codeHint?: string;
  onTelegram: () => void;
  onEmail: (fields: AccessFields) => boolean;
};
