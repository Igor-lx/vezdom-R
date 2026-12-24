import type { ReactNode, Ref } from "react";
import type { LogoutScope } from "@/entities/session";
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
export type AccessIntent = "signIn" | "register";
export type DialogIntent = AccessIntent | null;
type AccessContent = StyleProps<"dialog" | "hint"> & { children?: ReactNode };
export type AccessDialogProps = AccessContent & { intent: AccessIntent; onClose: () => void };
export type SessionControlProps = SessionStyles & AccessContent & { onSignedOut?: () => void };
