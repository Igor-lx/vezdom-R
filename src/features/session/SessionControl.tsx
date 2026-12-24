import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSessionSelection } from "@/entities/session";
import { AccessDialog } from "./AccessDialog";
import { selectActiveSession } from "./model";
import { SessionActions } from "./SessionActions";
import type { AccessIntent, DialogIntent, SessionControls, SessionControlProps } from "./types";
import { useLogout } from "./useLogout";
import { useSessionFocus } from "./useSessionFocus";

export function SessionControl({ classNames, children, onSignedOut }: SessionControlProps) {
  const { t } = useTranslation("terms");
  const state = useSessionSelection(selectActiveSession);
  const active = state.status === "ready" ? state.value : null;
  const logout = useLogout(active, onSignedOut);
  const [intent, setIntent] = useState<DialogIntent>(null);
  const { actionRef, requestFocus } = useSessionFocus(
    intent !== null || state.status === "loading" || logout.isPending,
  );

  let actions: SessionControls;
  if (state.status === "loading") {
    actions = { kind: "loading" };
  } else if (state.status === "error") {
    actions = {
      kind: "error",
      onRetry: () => {
        requestFocus();
        state.retry();
      },
    };
  } else if (active) {
    actions = {
      kind: "signedIn",
      name: active.name || t("auth.unnamed"),
      pending: logout.isPending,
      failed: logout.isError,
      onSignOut: () => {
        requestFocus();
        logout.mutate(active.scope);
      },
    };
  } else {
    function open(intent: AccessIntent) {
      requestFocus();
      setIntent(intent);
    }
    actions = {
      kind: "guest",
      onSignIn: () => open("signIn"),
      onRegister: () => open("register"),
    };
  }

  // An old dialog must never reopen after logout or a failed session refresh.
  if (intent && actions.kind !== "guest") setIntent(null);

  return (
    <>
      <SessionActions {...actions} actionRef={actionRef} classNames={classNames} />
      {intent && (
        <AccessDialog intent={intent} onClose={() => setIntent(null)} classNames={classNames}>
          {children}
        </AccessDialog>
      )}
    </>
  );
}
