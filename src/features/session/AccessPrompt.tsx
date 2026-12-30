import { useContext } from "react";
import { Trans } from "react-i18next";
import { useStyleMap } from "@/shared/styles";
import { Button, linkStyles } from "@/shared/ui";
import { GuestAccessContext } from "./accessContext";
import type { AccessPromptProps } from "./types";
import styles from "./AccessPrompt.module.scss";

export function AccessPrompt({ intent, classNames }: AccessPromptProps) {
  const guest = useContext(GuestAccessContext)?.[intent];
  const s = useStyleMap(styles, classNames);
  if (!guest) return null;
  const action = {
    classNames: linkStyles,
    className: s.accessLink,
    "aria-haspopup": "dialog",
  } as const;
  return (
    <p className={s.access}>
      <Trans
        ns="terms"
        i18nKey={intent === "provider" ? "join.access" : "request.access"}
        components={{
          login: <Button {...action} onClick={guest.onSignIn} />,
          register: <Button {...action} onClick={guest.onRegister} />,
        }}
      />
    </p>
  );
}
