import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { href, type Language } from "@/shared/config/routes";
import { Check, Plus } from "lucide-react";
import {
  Button,
  Card,
  Accordion,
  Checkbox,
  CheckboxGroup,
  Dialog,
  Dropdown,
  Input,
  Link,
  Radio,
  RadioGroup,
  Select,
  Textarea,
} from "@/shared/ui";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import s from "./UiPage.module.scss";

export function UiPage() {
  const lang = useOutletContext<Language>();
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
        <Card className={s.stack}>
          <h2>Ссылки и меню</h2>
          <div className={s.menu}>
            <Link to={href("home", lang)}>На главную</Link>
            <Dropdown label="Разделы">
              <Link to={href("partners", lang)}>Исполнителям</Link>
              <Link to={href("rentals", lang)}>Прокат авто</Link>
              <Link to={href("customer", lang)}>Мои заявки</Link>
            </Dropdown>
          </div>
          <h2>Выбор</h2>
          <div className={s.row}>
            <Checkbox label="Срочно" defaultChecked />
            <Checkbox label="Без звонка" />
          </div>
          <div className={s.row} role="radiogroup" aria-label="Срок">
            <Radio name="date" label="Сегодня" defaultChecked />
            <Radio name="date" label="Завтра" />
          </div>
          <h2>Аккордеон</h2>
          <Accordion
            items={[
              {
                id: "request",
                label: "Как оставить заявку?",
                content: "Выберите услугу, укажите город и опишите задачу.",
              },
              {
                id: "status",
                label: "Где проверить статус?",
                content: <Link to={href("customer", lang)}>Открыть мои заявки</Link>,
              },
            ]}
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
