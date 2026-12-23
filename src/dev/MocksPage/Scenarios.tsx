import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Button, Dialog, Select } from "@/shared/ui";
import { profiles, responseModes, type Scenario } from "@/mocks/data/scenarios";
import { useScenario } from "@/mocks/useScenario";
import s from "./MocksPage.module.scss";

export function Scenarios() {
  const [open, setOpen] = useState(false);
  const { scenario, change } = useScenario();
  return (
    <>
      <Button
        icon={<SlidersHorizontal />}
        size="small"
        variant="outline"
        aria-label="Сценарии"
        onClick={() => setOpen(true)}
      >
        Сценарии
      </Button>
      <Dialog title="Сценарии" closeLabel="Закрыть" open={open} onClose={() => setOpen(false)}>
        <Select
          label="Пользователь"
          value={scenario.profile}
          onChange={(e) => change({ profile: e.target.value as Scenario["profile"] })}
        >
          {Object.entries(profiles).map(([key, text]) => (
            <option key={key} value={key}>
              {text}
            </option>
          ))}
        </Select>
        <Select
          label="Ответ API для данных"
          value={scenario.mode}
          onChange={(e) => change({ mode: e.target.value as Scenario["mode"] })}
        >
          {Object.entries(responseModes).map(([key, text]) => (
            <option key={key} value={key}>
              {text}
            </option>
          ))}
        </Select>
        <label className={s.delay}>
          Задержка ответа · {scenario.delay} мс
          <input
            type="range"
            min="0"
            max="3000"
            step="50"
            value={scenario.delay}
            onChange={(e) => change({ delay: e.target.valueAsNumber })}
          />
        </label>
        <div className={s.row}>
          <Button variant="text" onClick={() => change()}>
            Сбросить
          </Button>
          <Button onClick={() => setOpen(false)}>Готово</Button>
        </div>
      </Dialog>
    </>
  );
}
