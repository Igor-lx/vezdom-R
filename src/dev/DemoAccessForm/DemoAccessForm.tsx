import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useScenario } from "@/mocks/useScenario";
import { href } from "@/shared/config/routes";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { useStyleMap } from "@/shared/styles";
import { Button, Input, Link, linkStyles } from "@/shared/ui";
import { registerDevTranslations } from "../i18n";
import type { AccessFields, DemoAccessFormProps } from "./types";
import styles from "./DemoAccessForm.module.scss";

registerDevTranslations();
const demoCode = "123456";

export default function DemoAccessForm({ classNames }: DemoAccessFormProps) {
  const { t } = useTranslation("dev");
  const s = useStyleMap(styles, classNames);
  const locale = useSiteLocale();
  const { signIn } = useScenario();
  const [enterCode, setEnterCode] = useState(false);
  const {
    register,
    handleSubmit,
    resetField,
    formState: { errors },
  } = useForm<AccessFields>({
    defaultValues: { email: "demo@example.com", code: "" },
  });
  const submit = handleSubmit(() => {
    if (enterCode) signIn("email");
    else setEnterCode(true);
  });

  return (
    <form className={s.form} onSubmit={submit} autoComplete="off">
      <p className={s.note}>{t("demoAccess")}</p>
      {enterCode ? (
        <>
          <Input
            key="code"
            label={t("emailCode")}
            inputMode="numeric"
            autoFocus
            required
            hint={t("demoCode", { code: demoCode })}
            error={errors.code && t("wrongCode")}
            {...register("code", { validate: (value) => value === demoCode })}
          />
          <Button type="submit">{t("continue")}</Button>
          <Button
            classNames={linkStyles}
            onClick={() => {
              resetField("code");
              setEnterCode(false);
            }}
          >
            {t("changeEmail")}
          </Button>
        </>
      ) : (
        <>
          <Button onClick={() => signIn("telegram")}>{t("auth.telegram", { ns: "terms" })}</Button>
          <span className={s.divider}>{t("or")}</span>
          <Input key="email" label={t("email")} type="email" required {...register("email")} />
          <Button type="submit" variant="outline">
            {t("auth.send_code", { ns: "terms" })}
          </Button>
        </>
      )}
      <Link to={href("privacy", locale)} target="_blank" className={s.link}>
        {t("privacy", { ns: "translation" })}
      </Link>
    </form>
  );
}
