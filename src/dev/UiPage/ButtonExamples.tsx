import type { ButtonExamplesProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { Trans, useTranslation } from "react-i18next";
import {
  buttonStyles,
  linkStyles,
  type ButtonSize,
  Button,
  Card,
  CheckboxGroup,
  Dialog,
  LabeledDivider,
  RadioGroup,
} from "@/shared/ui";
import styles from "./UiPage.module.scss";

const selectedParts = { amount: <span /> };
const allChannels = ["email", "telegram"];
const noChannels: string[] = [];
export function ButtonExamples({
  blocked,
  onToggleFields,
  dialogOpen,
  onDialogChange,
  classNames,
}: ButtonExamplesProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation("dev");
  const [channels, setChannels] = useState<string[]>(["email"]);
  const [size, setSize] = useState<ButtonSize>("normal");

  const sizeOptions = [
    { value: "normal" as const, label: t("normal") },
    { value: "small" as const, label: t("compact") },
  ];
  const channelOptions = [
    { value: "email" as const, label: t("email") },
    { value: "telegram" as const, label: t("telegram") },
  ];
  return (
    <>
      <Card className={s.stack}>
        <h3>{t("buttons")}</h3>
        <div className={s.row}>
          <Button size={size} icon={<Plus />} onClick={() => onDialogChange(true)}>
            {t("openDialog")}
          </Button>
          <Button
            size={size}
            classNames={blocked ? buttonStyles.danger : buttonStyles.outline}
            onClick={onToggleFields}
          >
            {t(blocked ? "enable" : "disable")}
          </Button>
          <Button classNames={linkStyles} onClick={() => setChannels(allChannels)}>
            {t("all")}
          </Button>
          <Button size={size} variant="danger" onClick={() => setChannels(noChannels)}>
            {t("none")}
          </Button>
          <Button size={size} loading>
            {t("busy")}
          </Button>
          <Button size={size} disabled>
            {t("disabled")}
          </Button>
        </div>
        <LabeledDivider>{t("divider")}</LabeledDivider>
        <RadioGroup
          legend={t("size")}
          name="size"
          value={size}
          options={sizeOptions}
          onChange={setSize}
        />
        <CheckboxGroup
          name="channels"
          legend={t("channels")}
          value={channels}
          onChange={setChannels}
          options={channelOptions}
        />
      </Card>
      <Dialog
        open={dialogOpen}
        title={t("dialog")}
        closeLabel={t("close", { ns: "translation" })}
        onClose={() => onDialogChange(false)}
      >
        <p>
          <Trans t={t} i18nKey="selected" count={channels.length} components={selectedParts} />
        </p>
        <Button icon={<Check />} onClick={() => onDialogChange(false)}>
          {t("done")}
        </Button>
      </Dialog>
    </>
  );
}
