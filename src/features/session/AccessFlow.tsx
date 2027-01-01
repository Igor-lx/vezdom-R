import { useReducer } from "react";
import { useTranslation } from "react-i18next";
import type { AccessOperation, VerificationResult, VerifiedIdentity } from "@/services/types";
import { useStyleMap } from "@/shared/styles";
import { AccessDialog } from "./AccessDialog";
import { AccessMethods } from "./AccessMethods";
import { ProviderOption } from "./ProviderOption";
import { accessSteps } from "./accessSteps";
import { RegistrationCompletion } from "./RegistrationCompletion";
import type { AccessFlowProps } from "./types";
import styles from "./SessionControl.module.scss";

export function AccessFlow({
  mode,
  source,
  initialIntent = "customer",
  classNames,
  onClose,
  defaultEmail,
  onTelegram,
  onEmail,
  onRequestCode,
  onSuccess,
  renderPicker,
}: AccessFlowProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const [state, dispatch] = useReducer(accessSteps, {
    mode,
    intent: initialIntent,
    email: defaultEmail,
    pending: null,
    expired: false,
  });
  const provider = state.intent === "provider";
  const registering = state.mode === "register";
  function complete(identity: VerifiedIdentity, operation: AccessOperation) {
    const role = operation === "register" ? state.intent : "customer";
    if (identity.commit(operation, role)) onSuccess(state.intent);
    else dispatch({ type: "expired", intent: initialIntent });
  }

  function verified(identity: VerificationResult) {
    if (!identity) return false;
    if (!identity.known && !registering) dispatch({ type: "missing", identity });
    else complete(identity, registering ? "register" : "signIn");
    return true;
  }
  const pending = state.pending;
  const roleOption = (
    <ProviderOption
      source={source}
      checked={provider}
      onChange={(checked) => dispatch({ type: "role", intent: checked ? "provider" : "customer" })}
    />
  );
  return (
    <AccessDialog
      mode={state.mode}
      accountMissing={Boolean(pending)}
      onClose={onClose}
      classNames={classNames}
    >
      {state.expired && <p role="alert">{t("auth.proof_expired")}</p>}
      {pending ? (
        <RegistrationCompletion
          switchingAccount={state.mode === "switchTelegram"}
          identity={pending}
          roleChoice={roleOption}
          onSubmit={() => complete(pending, "register")}
          onBack={() => dispatch({ type: "back", intent: initialIntent })}
        />
      ) : state.mode === "switchTelegram" ? (
        renderPicker(verified)
      ) : (
        <AccessMethods
          mode={state.mode}
          defaultEmail={state.email}
          onRegister={() => dispatch({ type: "register" })}
          onRequestCode={onRequestCode}
          onTelegram={() => verified(onTelegram())}
          onEmail={(fields) => verified(onEmail(fields))}
        >
          <p className={s.hint}>{t("auth.existing")}</p>
          {roleOption}
        </AccessMethods>
      )}
    </AccessDialog>
  );
}
