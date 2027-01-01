import { Suspense, useCallback, useContext, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { useSessionSelection } from "@/entities/session";
import type { RegistrationIntent } from "@/services/types";
import { pageIdentity } from "@/shared/config/locale";
import { useIsomorphicLayoutEffect } from "@/shared/hooks";
import styles from "./SessionControl.module.scss";
import { AccessDialog } from "./AccessDialog";
import {
  GuestAccessContext,
  ProviderConfirmationContext,
  SessionActionsContext,
} from "./accessContext";
import { ProviderJoinDialog } from "./ProviderJoinDialog";
import { selectActiveSession, sessionControls } from "./model";
import { SessionActions } from "./SessionActions";
import type {
  AccessMode,
  AccessSource,
  PageAccessProps,
  DialogMode,
  GuestControls,
  OpenProviderConfirmation,
  SessionActionsProps,
  SessionButtonsProps,
  SessionControlProps,
} from "./types";
import { useLogout } from "./useLogout";
import { useSessionFocus } from "./useSessionFocus";

// This scope mounts before the lazy form. Only an open/pending dialog observes navigation.
function PageAccessDialog({
  dialog: Dialog = AccessDialog,
  action,
  onClose,
  classNames,
}: PageAccessProps) {
  const { t } = useTranslation();
  const current = pageIdentity(useLocation().pathname);
  const [origin] = useState(current);
  useIsomorphicLayoutEffect(() => {
    if (origin !== current) onClose();
  }, [origin, current, onClose]);
  if (origin !== current) return null;
  if (action.kind === "confirmProvider") {
    return <ProviderJoinDialog customer={action.customer} onClose={onClose} />;
  }
  return (
    <Suspense
      fallback={
        <span role="status" className={styles.waiting}>
          {t("loading")}
        </span>
      }
    >
      <Dialog
        mode={action.kind}
        source={action.kind === "switchTelegram" ? "switchAccount" : action.source}
        initialIntent={action.kind === "switchTelegram" ? undefined : action.intent}
        onClose={onClose}
        classNames={classNames}
      />
    </Suspense>
  );
}

export function SessionButtons({ staticNameRef }: SessionButtonsProps) {
  const actions = useContext(SessionActionsContext);
  return actions && <SessionActions {...actions} staticNameRef={staticNameRef} />;
}

export function SessionControl({ classNames, children, dialog }: SessionControlProps) {
  const { t } = useTranslation("terms");
  const state = useSessionSelection(selectActiveSession);
  const active = state.status === "ready" ? state.value : null;
  const { mutate, isPending, isError } = useLogout(active);
  const [mode, setMode] = useState<DialogMode>(null);
  const { actionRef, requestFocus } = useSessionFocus(
    mode !== null || state.status === "loading" || isPending,
  );

  const close = useCallback(() => setMode(null), []);
  const confirmProvider = useCallback<OpenProviderConfirmation>((customer) => {
    setMode({ kind: "confirmProvider", customer });
  }, []);
  const guest = useMemo(() => {
    function open(
      kind: AccessMode,
      intent: RegistrationIntent,
      source: AccessSource = intent === "provider" ? "join" : "standard",
    ) {
      requestFocus();
      setMode({ kind, intent, source });
    }
    function controls(intent: RegistrationIntent): GuestControls {
      return {
        kind: "guest",
        onSignIn: () => open("signIn", intent),
        onRegister: () => open("register", intent),
      };
    }
    return {
      customer: controls("customer"),
      provider: controls("provider"),
      onRequest: () => open("signIn", "customer", "request"),
    };
  }, [requestFocus]);

  const onSignOut = useCallback(() => {
    if (!active) return;
    requestFocus();
    mutate(active);
  }, [active, mutate, requestFocus]);
  const revision = active?.revision;
  const openSwitch = useCallback(() => {
    if (revision !== undefined) setMode({ kind: "switchTelegram", revision });
  }, [revision]);
  const onSwitchAccount = dialog && revision !== undefined ? openSwitch : undefined;
  const fallbackName = t("auth.unnamed");
  // Dialog visibility is local. Publish only inputs that affect the session controls.
  const actions = useMemo<SessionActionsProps>(
    () => ({
      ...sessionControls(
        state,
        guest.customer,
        { isPending, isError },
        onSignOut,
        requestFocus,
        fallbackName,
        onSwitchAccount,
      ),
      actionRef,
      classNames,
    }),
    [
      state,
      guest,
      isPending,
      isError,
      onSignOut,
      requestFocus,
      fallbackName,
      onSwitchAccount,
      actionRef,
      classNames,
    ],
  );
  if (mode?.kind === "switchTelegram") {
    if (mode.revision !== revision || !active?.canSwitchTelegram) setMode(null);
  } else if (mode && mode.kind !== "confirmProvider" && actions.kind === "signedIn") {
    // A background error cannot confirm a change of identity. Keep the guest draft in memory.
    setMode(null);
  }

  return (
    <ProviderConfirmationContext value={confirmProvider}>
      <GuestAccessContext value={actions.kind === "guest" ? guest : null}>
        <SessionActionsContext value={actions}>{children}</SessionActionsContext>
        {mode && (
          <PageAccessDialog action={mode} onClose={close} classNames={classNames} dialog={dialog} />
        )}
      </GuestAccessContext>
    </ProviderConfirmationContext>
  );
}
