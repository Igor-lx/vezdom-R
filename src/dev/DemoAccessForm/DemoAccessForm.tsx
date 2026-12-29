import { useState } from "react";
import { mapSession } from "@/entities/session";
import { AccessDialog } from "@/features/session/AccessDialog";
import { AccessMethods } from "@/features/session/AccessMethods";
import { defaultEmail } from "@/mocks/data/scenarios";
import { confirmEmailCode, requestEmailCode } from "@/mocks/emailCode";
import type { DemoLogin } from "@/mocks/data/types";
import { store } from "@/mocks/store";
import { useDemoSignIn } from "@/mocks/useScenario";
import type { RegistrationIntent } from "@/services/types";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { TelegramPicker } from "./TelegramPicker";
import type { DemoAccessDialogProps } from "./types";

export default function DemoAccessDialog({ onConfirmed, ...frame }: DemoAccessDialogProps) {
  const locale = useSiteLocale();
  const signIn = useDemoSignIn();
  // Bind the choice to the session that opened this dialog, even if the scenario changes.
  const [revision] = useState(() => store.get().revision);
  const [accounts] = useState(() =>
    frame.mode === "switchTelegram" ? store.telegramAccounts() : [],
  );
  function confirm(login: DemoLogin, intent: RegistrationIntent) {
    const response = signIn(login, intent, locale, revision);
    if (response) onConfirmed(intent, mapSession(response));
    frame.onClose();
  }
  if (frame.mode === "switchTelegram") {
    return (
      <TelegramPicker
        accounts={accounts}
        onClose={frame.onClose}
        onSelect={(account) => confirm({ method: "telegram", account }, "customer")}
      />
    );
  }
  return (
    <AccessDialog {...frame}>
      {(intent, registration) => (
        <AccessMethods
          registration={registration}
          defaultEmail={defaultEmail}
          onRequestCode={requestEmailCode}
          onTelegram={() => confirm({ method: "telegram" }, intent)}
          onEmail={({ email, code }) => {
            if (!confirmEmailCode(email, code)) return false;
            confirm({ method: "email", email }, intent);
            return true;
          }}
        />
      )}
    </AccessDialog>
  );
}
