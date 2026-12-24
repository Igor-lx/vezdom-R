import type { ReactNode, Ref } from "react";
import type { LogoutScope } from "@/entities/session";
import type { RegistrationIntent } from "@/services/types";
import type { StyleProps } from "@/shared/styles";

type SessionStyles = StyleProps<"root" | "action" | "retry" | "register" | "name">;

export type SessionControls =
  | { kind: "guest"; onSignIn: () => void; onRegister: () => void }
  | { kind: "loading" }
  | { kind: "error"; onRetry: () => void }
  | { kind: "signedIn"; name: string; onSignOut: () => void; pending: boolean; failed: boolean };
export type SessionActionsProps = SessionControls &
  SessionStyles & { actionRef?: Ref<HTMLButtonElement> };

export type SessionAction = {
  label: "signin" | "logout" | "retryLogout" | "retry" | "loading";
  onClick?: () => void;
  loading?: boolean;
  retry?: boolean;
  opensDialog?: boolean;
};
export type ActiveSession = { scope: LogoutScope; name: string } | null;
export type AccessMode = "signIn" | "register";
export type DialogMode = AccessMode | null;
type AccessContent = StyleProps<"dialog" | "hint" | "option" | "description"> & {
  children?: (intent: RegistrationIntent) => ReactNode;
};
export type AccessDialogProps = AccessContent & { mode: AccessMode; onClose: () => void };
export type SessionControlProps = SessionStyles & AccessContent & { onSignedOut?: () => void };

export type AccessFields = { email: string; code: string };
export type AccessMethodsProps = StyleProps<"form" | "divider" | "link"> & {
  defaultEmail?: string;
  codeHint?: string;
  onTelegram: () => void;
  onEmail: (fields: AccessFields) => boolean;
};
