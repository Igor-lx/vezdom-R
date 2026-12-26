import { Suspense, useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { useSessionSelection } from "@/entities/session";
import { pageIdentity } from "@/shared/config/locale";
import { useIsomorphicLayoutEffect } from "@/shared/hooks";
import styles from "./SessionControl.module.scss";
import { AccessDialog } from "./AccessDialog";
import { selectActiveSession, sessionControls } from "./model";
import { SessionActions } from "./SessionActions";
import type {
  AccessMode,
  PageAccessProps,
  DialogMode,
  GuestControls,
  SessionControlProps,
} from "./types";
import { useLogout } from "./useLogout";
import { useSessionFocus } from "./useSessionFocus";

// This scope mounts before the lazy form. Only an open/pending dialog observes navigation.
function PageAccessDialog({ children, ...props }: PageAccessProps) {
  const { t } = useTranslation();
  const current = pageIdentity(useLocation().pathname);
  const [origin] = useState(current);
  const { onClose } = props;
  useIsomorphicLayoutEffect(() => {
    if (origin !== current) onClose();
  }, [origin, current, onClose]);
  if (origin !== current) return null;
  return (
    <Suspense
      fallback={
        <span role="status" className={styles.waiting}>
          {t("loading")}
        </span>
      }
    >
      {children ? children(props) : <AccessDialog {...props} />}
    </Suspense>
  );
}

export function SessionControl({ classNames, children, onSignedOut }: SessionControlProps) {
  const { t } = useTranslation("terms");
  const state = useSessionSelection(selectActiveSession);
  const active = state.status === "ready" ? state.value : null;
  const logout = useLogout(active, onSignedOut);
  const [mode, setMode] = useState<DialogMode>(null);
  const { actionRef, requestFocus } = useSessionFocus(
    mode !== null || state.status === "loading" || logout.isPending,
  );

  const close = useCallback(() => setMode(null), []);
  const guest = useMemo<GuestControls>(() => {
    function open(next: AccessMode) {
      requestFocus();
      setMode({ kind: next });
    }
    return {
      kind: "guest",
      onSignIn: () => open("signIn"),
      onRegister: () => open("register"),
    };
  }, [requestFocus]);

  const { mutate } = logout;
  const onSignOut = useCallback(() => {
    if (!active) return;
    requestFocus();
    mutate(active);
  }, [active, mutate, requestFocus]);
  const revision = active?.revision;
  const openSwitch = useCallback(() => {
    if (revision !== undefined) setMode({ kind: "switchTelegram", revision });
  }, [revision]);
  const actions = sessionControls(
    state,
    guest,
    logout,
    onSignOut,
    requestFocus,
    t("auth.unnamed"),
    children && revision !== undefined ? openSwitch : undefined,
  );
  if (mode?.kind === "switchTelegram") {
    if (mode.revision !== revision || !active?.canSwitchTelegram) setMode(null);
  } else if (mode && actions.kind !== "guest") setMode(null);

  return (
    <>
      <SessionActions {...actions} actionRef={actionRef} classNames={classNames} />
      {mode && (
        <PageAccessDialog mode={mode.kind} onClose={close} classNames={classNames}>
          {children}
        </PageAccessDialog>
      )}
    </>
  );
}
