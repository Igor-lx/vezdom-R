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
  RadioGroup,
} from "@/shared/ui";
import styles from "./UiPage.module.scss";

export function ButtonExamples({ blocked, onToggleFields, classNames }: ButtonExamplesProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation("dev");
  const [modal, setModal] = useState(false);
  const [channels, setChannels] = useState<string[]>(["email"]);
  const [size, setSize] = useState<ButtonSize>("normal");

  return (
    <>
      <Card className={s.stack}>
        <h2>{t("buttons")}</h2>
        <div className={s.row}>
          <Button size={size} icon={<Plus />} onClick={() => setModal(true)}>
            {t("openDialog")}
          </Button>
          <Button
            size={size}
            classNames={blocked ? buttonStyles.danger : buttonStyles.outline}
            onClick={onToggleFields}
          >
            {t(blocked ? "enable" : "disable")}
          </Button>
          <Button classNames={linkStyles} onClick={() => setChannels(["email", "telegram"])}>
            {t("all")}
          </Button>
          <Button size={size} variant="danger" onClick={() => setChannels([])}>
            {t("none")}
          </Button>
          <Button size={size} loading>
            {t("busy")}
          </Button>
          <Button size={size} disabled>
            {t("disabled")}
          </Button>
        </div>
        <RadioGroup
          legend={t("size")}
          name="size"
          value={size}
          options={[
            { value: "normal", label: t("normal") },
            { value: "small", label: t("compact") },
          ]}
          onChange={setSize}
        />
        <CheckboxGroup
          name="channels"
          legend={t("channels")}
          value={channels}
          onChange={setChannels}
          options={[
            { value: "email", label: t("email") },
            { value: "telegram", label: t("telegram") },
          ]}
        />
      </Card>
      <Dialog
        open={modal}
        title={t("dialog")}
        closeLabel={t("close", { ns: "translation" })}
        onClose={() => setModal(false)}
      >
        <p>
          <Trans
            t={t}
            i18nKey="selected"
            count={channels.length}
            components={{ amount: <span /> }}
          />
        </p>
        <Button icon={<Check />} onClick={() => setModal(false)}>
          {t("done")}
        </Button>
      </Dialog>
    </>
  );
}
