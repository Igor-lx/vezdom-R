import type { ScenariosProps } from "./types";
import { useRootClass, useStyleMap } from "@/shared/styles";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Button, Dialog, Input, Select } from "@/shared/ui";
import { profiles, responseModes } from "@/mocks/data/scenarios";
import { useScenario } from "@/mocks/useScenario";
import styles from "./MocksPage.module.scss";

export function Scenarios({ classNames }: ScenariosProps) {
  const s = useStyleMap(styles, classNames);
  const delayClasses = useRootClass(s.delay);
  const { t } = useTranslation("dev");
  const [open, setOpen] = useState(false);
  const { scenario, change } = useScenario();
  return (
    <>
      <Button
        icon={<SlidersHorizontal />}
        size="small"
        variant="outline"
        aria-label={t("scenarios")}
        onClick={() => setOpen(true)}
      >
        {t("scenarios")}
      </Button>
      <Dialog
        title={t("scenarios")}
        closeLabel={t("close", { ns: "translation" })}
        open={open}
        onClose={() => setOpen(false)}
      >
        <Select
          label={t("user")}
          value={scenario.profile}
          onChange={(e) => {
            const profile = profiles.find((key) => key === e.target.value);
            if (profile) change({ profile });
          }}
        >
          {profiles.map((key) => (
            <option key={key} value={key}>
              {t(`profiles.${key}`)}
            </option>
          ))}
        </Select>
        <Select
          label={t("response")}
          value={scenario.mode}
          onChange={(e) => {
            const mode = responseModes.find((key) => key === e.target.value);
            if (mode) change({ mode });
          }}
        >
          {responseModes.map((key) => (
            <option key={key} value={key}>
              {t(`modes.${key}`)}
            </option>
          ))}
        </Select>
        <Input
          classNames={delayClasses}
          label={t("delay") + " · " + t("duration", { ms: scenario.delay })}
          type="range"
          min="0"
          max="3000"
          step="50"
          value={scenario.delay}
          onChange={(e) => change({ delay: e.target.valueAsNumber })}
        />
        <div className={s.row}>
          <Button variant="text" onClick={() => change()}>
            {t("reset")}
          </Button>
          <Button onClick={() => setOpen(false)}>{t("done")}</Button>
        </div>
      </Dialog>
    </>
  );
}
