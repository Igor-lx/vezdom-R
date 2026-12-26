import { ArrowRight, Check, UserRoundPlus } from "lucide-react";
import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { useRootClass, useStyleMap } from "@/shared/styles";
import { Button, Dialog, LabeledDivider } from "@/shared/ui";
import type { TelegramPickerProps } from "./types";
import styles from "./TelegramPicker.module.scss";

function initials(name: string) {
  return name
    .match(/[\p{L}\p{N}][\p{L}\p{N}-]*/gu)
    ?.slice(0, 2)
    .map((part) => part.charAt(0))
    .join("");
}

export function TelegramPicker({ accounts, onClose, onSelect, classNames }: TelegramPickerProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const dialogClasses = useRootClass(s.root);
  const dividerClasses = useRootClass(s.divider);
  const choices = [
    ...accounts.filter((account) => account.current),
    ...accounts.filter((account) => !account.current),
    { id: "new", name: t("auth.other"), current: false } as const,
  ];
  return (
    <Dialog
      open
      title={t("auth.switch")}
      closeLabel={t("close", { ns: "translation" })}
      onClose={onClose}
      classNames={dialogClasses}
    >
      <p className={s.hint}>{t("auth.choose_account")}</p>
      <div className={s.list}>
        {choices.map(({ id, name, current }) => (
          <Fragment key={id}>
            {id === "new" && accounts.length > 0 && (
              <LabeledDivider classNames={dividerClasses}>{t("auth.or")}</LabeledDivider>
            )}
            <Button
              variant="outline"
              className={s.choice}
              disabled={current}
              onClick={() => onSelect(id)}
            >
              <span className={s.avatar} aria-hidden="true">
                {id === "new" ? <UserRoundPlus /> : initials(name)}
              </span>
              <span className={s.name} dir="auto">
                {name}
              </span>
              {current ? (
                <span className={s.current}>
                  <Check aria-hidden="true" />
                  {t("auth.current_account")}
                </span>
              ) : (
                <ArrowRight aria-hidden="true" />
              )}
            </Button>
          </Fragment>
        ))}
      </div>
    </Dialog>
  );
}
