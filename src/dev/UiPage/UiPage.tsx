import { useState } from "react";
import { Check, Plus } from "lucide-react";
import {
  Button,
  Card,
  Accordion,
  CheckboxGroup,
  Dialog,
  Input,
  RadioGroup,
  Select,
  Textarea,
} from "@/shared/ui";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import s from "./UiPage.module.scss";

export function UiPage() {
  const [modal, setModal] = useState(false);
  const [channels, setChannels] = useState<string[]>(["email"]);
  const [size, setSize] = useState<"small" | "normal">("normal");
  const [blocked, setBlocked] = useState(false);
  return (
    <>
      <PageTitle>Компоненты</PageTitle>
      <div className={s.grid}>
        <Card className={s.stack}>
          <h2>Кнопки</h2>
          <div className={s.row}>
            <Button size={size} icon={<Plus />} onClick={() => setModal(true)}>
              Открыть окно
            </Button>
            <Button size={size} variant="outline" onClick={() => setBlocked(!blocked)}>
              {blocked ? "Включить поля" : "Отключить поля"}
            </Button>
            <Button size={size} variant="text" onClick={() => setChannels(["email", "telegram"])}>
              Выбрать всё
            </Button>
            <Button size={size} variant="danger" onClick={() => setChannels([])}>
              Снять выбор
            </Button>
            <Button size={size} loading>
              Загрузка
            </Button>
            <Button size={size} disabled>
              Недоступно
            </Button>
          </div>
          <RadioGroup
            legend="Размер кнопок"
            name="size"
            value={size}
            options={[
              { value: "normal", label: "Обычный" },
              { value: "small", label: "Компактный" },
            ]}
            onChange={setSize}
          />
          <CheckboxGroup
            name="channels"
            legend="Каналы уведомлений"
            value={channels}
            onChange={setChannels}
            options={[
              { value: "email", label: "Email" },
              { value: "telegram", label: "Telegram" },
            ]}
          />
          <Accordion
            items={[
              {
                id: "one",
                label: "Раскрывающийся блок",
                content: "Содержимое блока остаётся доступным с клавиатуры.",
              },
            ]}
          />
        </Card>
        <Card className={s.stack}>
          <h2>Поля формы</h2>
          <Input label="Имя" placeholder="Анна" disabled={blocked} />
          <Select label="Город" disabled={blocked}>
            <option>Budva</option>
            <option>Kotor</option>
            <option>Tivat</option>
          </Select>
          <Textarea label="Комментарий" disabled={blocked} placeholder="Текст сообщения" />
          <Input
            label="Email"
            type="email"
            disabled={blocked}
            defaultValue="demo@"
            error="Пример сообщения об ошибке"
          />
        </Card>
        <Dialog
          open={modal}
          title="Диалоговое окно"
          closeLabel="Закрыть"
          onClose={() => setModal(false)}
        >
          <p>Выбрано каналов уведомлений — {channels.length}.</p>
          <Button icon={<Check />} onClick={() => setModal(false)}>
            Готово
          </Button>
        </Dialog>
      </div>
    </>
  );
}
