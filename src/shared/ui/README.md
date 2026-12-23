# Компоненты VEZDOM

Публичный интерфейс библиотеки находится в [index.ts](index.ts). Все компоненты принадлежат этому репозиторию. Примеры можно открыть в [галерее](http://127.0.0.1:5173/ru/dev/ui) после `npm run dev`.

## Подключение

```tsx
import { useTranslation } from "react-i18next";
import { Button } from "@/shared/ui";
import styles from "./RetryButton.module.scss";

export function RetryButton({ retry }: { retry: () => void }) {
  const { t } = useTranslation();
  return (
    <Button classNames={styles} variant="outline" onClick={retry}>
      {t("retry")}
    </Button>
  );
}
```

В `RetryButton.module.scss` достаточно описать те части, которые нужно изменить.

```scss
.root {
  min-width: 10rem;
}
.label {
  font-weight: var(--strong);
}
```

Можно передать отдельные классы из модуля страницы, например `classNames={{ root: s.retry, label: s.retryText }}`. Базовые классы сохраняются. Общие правила находятся в слое CSS `vezdom.base`, компоненты в `vezdom.ui`. Обычные правила SCSS-модуля страницы имеют приоритет над обоими слоями без повышения специфичности.

## Части для стилизации

| Компонент                     | Ключи `classNames`                                                                  |
| ----------------------------- | ----------------------------------------------------------------------------------- |
| `Button`                      | `root`, `icon`, `label`, `spinner`, `small`, `primary`, `outline`, `text`, `danger` |
| `Link`                        | `root`, `active`, `disabled`                                                        |
| `Card`                        | `root`                                                                              |
| `Input`, `Textarea`           | `root`, `label`, `control`, `hint`, `error`                                         |
| `Select`                      | Те же части, а также `wrapper` и `icon`                                             |
| `Checkbox`, `Radio`           | `root`, `control`, `label`                                                          |
| `CheckboxGroup`, `RadioGroup` | `root`, `legend`, `option`, `control`, `label`                                      |
| `Dropdown`                    | `root`, `trigger`, `icon`, `label`, `arrow`, `options`                              |
| `Accordion`                   | `root`, `item`, `summary`, `icon`, `content`                                        |
| `Dialog`                      | `root`, `content`, `header`, `title`, `close`, `icon`                               |

## Поведение

- Передавайте переведённый текст через `children`, `label`, `legend`, `title`, `closeLabel` и атрибуты доступности. Компонент с одной иконкой должен иметь доступное имя. При смене языка сохраняйте значения, ключи элементов и идентификаторы вариантов.
- У кнопки по умолчанию `type="button"`. Для отправки формы укажите `type="submit"`. Состояние `loading` блокирует повторные нажатия.
- Внутренние ссылки используют React Router. Для внешних адресов, скачивания и перехода в новую вкладку используется обычная ссылка. У `disabled` нет адреса перехода.
- Для полей передавайте `value` вместе с `onChange` или задавайте начальное значение через `defaultValue`. `ref` указывает на нативный элемент. Ошибка имеет приоритет над подсказкой. Отключение поля сохраняет ввод.
- У групп передавайте уникальные значения вариантов, общее имя и выбранное значение. В `onChange` группы сохраняют исходный тип числа или строки.
- Для формы используйте `Select`, для списка действий и ссылок — `Dropdown`. Меню закрывается по Escape, по действию и при выходе фокуса. Escape возвращает фокус на кнопку.
- `Accordion` использует нативные `details`. По умолчанию раскрывается один раздел. Для нескольких открытых разделов передайте `multiple`.
- Родитель управляет `open` и `onClose` диалога. Браузер отвечает за модальность и восстановление фокуса.

## Разработка

Держите состояние в ближайшем компоненте, который им управляет. Выносите поведение в локальный хук, если для него нужны подписки или синхронизация с DOM. В качестве примеров см. [useDropdown](Dropdown/useDropdown.ts) и [useModalDialog](Dialog/useModalDialog.ts). Для общих классов используйте [useStyleMap](../styles/useStyleMap.ts).

При добавлении элемента экспортируйте его с типами из `index.ts`, покажите в [галерее](../../dev/UiPage) и проверьте поведение в [тестах](tests). Команды `npm run check` и `npm run test:e2e` запускаются из корня проекта.
