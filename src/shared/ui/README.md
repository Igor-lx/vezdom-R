# Компоненты VEZDOM

Публичный интерфейс библиотеки находится в [index.ts](index.ts). Все компоненты принадлежат этому репозиторию. Примеры можно открыть в [галерее](http://127.0.0.1:5173/montenegro/ru/dev/ui) после `npm run dev`.

## Как проверить общие стили

Откройте галерею и измените CSS-переменные в [tokens.scss](../config/tuning/tokens.scss). При сохранении Vite обновляет оформление, а галерея считывает значения из браузера. Введённые данные формы сохраняются.

В начале страницы расположена палитра на светлом и тёмном фоне. Далее идут интерактивные примеры, сравнение кнопок, цвета интерфейса, типографика, отступы, размеры, скругления и тени. Подписи показывают имена переменных и текущие значения.

- `--primary` и `--secondary` задают фирменные цвета на светлом фоне. На тёмном используются `--on-dark` и `--accent`.
- `--button-hover`, `--outline-hover` и `--error-hover` управляют наведением на кнопки. Для ссылок есть пары `--link` и `--link-hover`, `--link-dark` и `--link-dark-hover`. Чтобы изменить один эффект независимо, замените ссылку `var(...)` в нужной переменной своим цветом.
- `--font-heading` и `--font-body` задают семейства шрифтов. Подключение файлов шрифтов находится в [fonts.css](../styles/fonts/fonts.css).

Обычное наведение и постоянные образцы в галерее используют [общие правила](../styles/_hover.scss). При добавлении общей переменной разместите образец в [Foundations](../../dev/UiPage/Foundations). [Браузерный тест](../../../e2e/gallery.spec.ts) сверяет подписи с переменными на `:root`.

## Контракт библиотеки

[Правила проекта](../../../AGENTS.md) действуют при разработке и при рефакторинге. Техническое поведение принадлежит компоненту. Родитель выбирает действие, передаёт данные и переводит весь текст, включая доступные имена. Импортируйте готовые элементы и типы через `@/shared/ui`.

| Компоненты                    | Содержание и поведение извне                                                                                                      | Общие части оформления                                               |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `Breadcrumbs`                 | `ancestors`, `current`, `aria-label`, необязательный `separator`                                                                  | `root`, `list`, `item`, `link`, `separator`, `current`               |
| `NavLinks`                    | `items` с подписями и параметрами `Link`, необязательный `separator`, атрибуты списка                                             | `root`, `item`, `link`, `separator`                                  |
| `Separator`                   | `variant` со значением `dot` (по умолчанию) или `line`                                                                            | `root`, `dot`, `line`                                                |
| `StatusIndicator`             | Текст статуса через `children` и цвет через `tone`                                                                                | `root`, `light`, `success`, `warning`, `error`                       |
| `LabeledDivider`              | Подпись с необязательной иконкой через `children`, атрибуты `span`                                                                | `root`                                                               |
| `Button`, `Link`              | `children`, `onClick`, адрес `to` для ссылки, нативные атрибуты                                                                   | `appearance`, `root`, `disabled`, `press`                            |
| `Input`, `Textarea`, `Select` | `label`, подсказка, ошибка, значение, нативные события, варианты `Select` через `children`                                        | `root`, `label`, `control`, `hint`, `error`                          |
| `Checkbox`, `Radio`           | `label`, `checked` или `defaultChecked`, события поля                                                                             | `root`, `label`, `control`                                           |
| `CheckboxGroup`, `RadioGroup` | `legend`, `options`, `value`, `onChange`                                                                                          | `root`, `legend`, `option`, `control`, `label`                       |
| `Card`                        | `children`, атрибуты и события контейнера                                                                                         | `root`                                                               |
| `LinkCard`                    | `label`, `description`, декоративная иконка `icon`, адрес `to` и поведение `Link`. Вся карточка служит одной ссылкой              | `root`, `surface`, `icon`, `label`, `description`, `arrow`           |
| `CardGroups`                  | Массив `items` с полями `id` и `section`, раскладка `rows`, функции `renderHeading` и `renderCard`, уровень заголовка `headingAs` | `root`, `rows`, `row`, `group`, `heading`, `divider`, `list`, `item` |
| `Dropdown`                    | `label`, `children`, `onOpenChange(open)`, действия дочерних элементов                                                            | `classNames` и `triggerClassNames` для кнопки                        |
| `Accordion`                   | `items`, `multiple`, `onItemToggle(id, open)`                                                                                     | `classNames` для разделов и содержимого                              |
| `Dialog`                      | `title`, необязательные `children`, `closeLabel`, `open`, `onClose`                                                               | `classNames` и `closeClassNames` для кнопки                          |

## Подключение

```tsx
import { useTranslation } from "react-i18next";
import { Button } from "@/shared/ui";
import styles from "./RetryButton.module.scss";
import type { RetryButtonProps } from "./types";

export function RetryButton({ retry }: RetryButtonProps) {
  const { t } = useTranslation();
  return (
    <Button classNames={styles} variant="outline" onClick={retry}>
      {t("retry")}
    </Button>
  );
}
```

Пример предполагает, что в соседнем `types.ts` объявлен `export type RetryButtonProps = { retry: () => void }`. В `RetryButton.module.scss` достаточно описать те части, которые нужно изменить.

```scss
.root {
  min-width: 10rem;
}
.label {
  font-weight: var(--strong);
}
```

Можно передать отдельные классы из модуля страницы, например `classNames={{ root: s.retry, label: s.retryText }}`. Базовые классы сохраняются. Компонент получает карту классов через [useStyleMap](../styles/useStyleMap.ts). Пока обе карты неизменны, хук сохраняет ссылку на результат. Для замены оформления на лету передайте другую карту.

```tsx
<Button classNames={blocked ? buttonStyles.danger : buttonStyles.outline} onClick={toggle}>
  {t(blocked ? "enable" : "disable")}
</Button>
```

`buttonStyles` экспортируется из `@/shared/ui`. Пример работает на [странице компонентов](../../dev/UiPage/ButtonExamples.tsx) с `useTranslation("dev")`. У кнопки по умолчанию основное оформление. Для одного из готовых вариантов можно также указать `variant="outline"`, `variant="text"` или `variant="danger"`. Свой SCSS-модуль без слоя можно передать поверх любого варианта.

### Список ссылок

[NavLinks](NavLinks/NavLinks.tsx) принимает любое число пунктов в порядке отображения. Декоративный `separator` ставится между пунктами и скрыт от скринридеров. Интервал между ссылками задаёт `--nav-links-gap`. Обёртку `nav` и её доступное имя задаёт родитель. Пример со страницами виден в [меню галереи](../../dev/DevLayout.tsx).

```tsx
const links = [
  { to: "#services", label: servicesLabel },
  { to: "#how", label: howLabel },
  { itemKey: "help", to: helpUrl, label: helpLabel, end: true },
];

<nav aria-label={navigationLabel}>
  <NavLinks items={links} separator={<Separator />} />
</nav>;
```

Для якоря нужен элемент с соответствующим `id` на странице. Внутри роутера обычный переход по якорю создаёт запись с собственным ключом и сохраняет параметры запроса. В HTML остаётся короткий адрес вида `#intro`. Вне роутера переход выполняет браузер. Пункт поддерживает параметры `Link`, включая `disabled`, `onClick` и `classNames`. Для меняющихся и повторяющихся адресов задавайте устойчивый `itemKey`, уникальный внутри списка. Он остаётся в React. Атрибут `id` остаётся в HTML и должен быть уникален на странице. При отсутствии `itemKey` ключом служит `id` или адрес. При пустом `items` компонент ничего не выводит.

Блокировка `Link` снимает `href` и исключает переход, сохраняя элемент и его `ref`. Для смены языка с сохранением прокрутки у внутренней ссылки есть `preventScrollReset`. Видимая ошибка поля всегда задаёт `aria-invalid="true"`. Внешний `aria-describedby` дополняется идентификатором ошибки или подсказки.

### Общее оформление Button и Link

[`BUTTON_PRESS_ENABLED`](../config/tuning/controls.ts) включает или отключает смещение при нажатии. [Стиль нажатия](Button/states/press.module.scss) общий для всех кнопок, включая `Button` со стилями ссылки, и ссылок с оформлением кнопки. Класс `press` можно передать в наборе стилей. Общий выключатель имеет приоритет. Смещение не применяется при блокировке, загрузке и системной настройке уменьшения движения.

```tsx
import { Button, Link, buttonStyles, linkStyles } from "@/shared/ui";

<Link classNames={buttonStyles.primary} to={homeUrl}>{homeLabel}</Link>
<Button classNames={linkStyles} onClick={selectAll}>{selectAllLabel}</Button>
```

`useActionStyles` выбирает полное оформление по ключу `appearance`. Готовая карта с этим ключом имеет приоритет над `variant`. Карта без него, например `{ root: s.extra }`, дополняет текущий вид. Для дополнительного класса поверх готовой карты можно использовать `className`. Ссылка сохраняет `href` и навигацию, кнопка сохраняет тип, события и блокировку. Для вложенных кнопок `Dropdown` и `Dialog` доступны те же карты.

Родитель передаёт `onClick` по необходимости. Тип наследуется из `ComponentPropsWithRef<"button">`. Управлять отправкой можно через `onSubmit` формы. Остальные нативные пропсы передаются на DOM-элемент через spread.

Порядок классов в HTML не задаёт приоритет CSS. В [global.scss](../styles/global.scss) закреплена последовательность слоёв от общих правил к более приоритетным.

1. `vezdom.base` задаёт общие правила.
2. `vezdom.ui` задаёт базовый вид компонентов.
3. `vezdom.variants` задаёт варианты внешнего вида.
4. `vezdom.states` оформляет состояния. Реальную блокировку задают `disabled` и `loading`.
5. `vezdom.site` содержит штатные стили блоков и страниц.

Обычные правила переданного SCSS-модуля без `@layer` имеют приоритет над штатными правилами этих слоёв, в том числе при загрузке файла раньше компонента. Инлайновые стили и `!important` подчиняются отдельным правилам CSS.

## Части для стилизации

| Компонент                     | Ключи `classNames`                                                                                                     |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `Breadcrumbs`                 | `root`, `list`, `item`, `link`, `separator`, `current`                                                                 |
| `NavLinks`                    | `root`, `item`, `link`, `separator`                                                                                    |
| `Separator`                   | `root`, `dot`, `line`                                                                                                  |
| `LabeledDivider`              | `root`                                                                                                                 |
| `Button`                      | `appearance`, `root`, `disabled`, `press`, `icon`, `label`, `spinner`, `small`, `primary`, `outline`, `text`, `danger` |
| `Link`                        | `appearance`, `root`, `active`, `disabled`, `press`                                                                    |
| `Card`                        | `root`                                                                                                                 |
| `Input`                       | `root`, `label`, `control`, `hint`, `error`                                                                            |
| `Textarea`                    | Те же части и `area`                                                                                                   |
| `Select`                      | Части `Input`, а также `wrapper` и `icon`                                                                              |
| `Checkbox`, `Radio`           | `root`, `control`, `label`                                                                                             |
| `CheckboxGroup`, `RadioGroup` | `root`, `legend`, `option`, `control`, `label`                                                                         |
| `Dropdown`                    | `root`, `trigger`, `icon`, `label`, `arrow`, `options`                                                                 |
| `Accordion`                   | `root`, `item`, `summary`, `icon`, `content`                                                                           |
| `Dialog`                      | `root`, `content`, `header`, `title`, `close`, `icon`                                                                  |

## Поведение

- [Separator](Separator/Separator.tsx) скрыт от скринридеров. Точка наследует цвет текста, вертикальная черта использует `--separator-color`. Можно передать свои классы через `classNames`. Родитель определяет видимость и отступы. Прежнее имя `DotSeparator` доступно как алиас. В галерее точка стоит рядом с путём к файлу стилей, черта разделяет кнопку и список разделов.

- [LabeledDivider](LabeledDivider/LabeledDivider.tsx) принимает переведённый текст через `children`. Линии рисуются псевдоэлементами, подпись доступна скринридерам. Для другого оформления можно передать CSS-модуль с классом `root` через `classNames`. Внешние отступы задаёт родитель. Пример есть в карточке кнопок в галерее.

- `Breadcrumbs` получает упорядоченный массив `ancestors` со ссылками `{ id?, to, label }` и отдельное название `current`. Для меняющихся адресов передайте стабильный `id`, чтобы сохранять фокус при смене страны или языка. По умолчанию ключом служит `to`. Разделитель по умолчанию — косая черта. Только текущая страница помечается `aria-current="page"`.

- Передавайте переведённый текст через `children`, `label`, `legend`, `title`, `closeLabel` и атрибуты доступности. Компонент с одной иконкой должен иметь доступное имя. При смене языка сохраняйте значения, ключи элементов и идентификаторы вариантов.
- У кнопки по умолчанию `type="button"`. Для отправки формы укажите `type="submit"`. Состояние `loading` блокирует повторные нажатия.
- Внутренние ссылки используют React Router. Для внешних адресов, скачивания и перехода в новую вкладку используется обычная ссылка. У `disabled` нет адреса перехода.
- Для полей передавайте `value` вместе с `onChange` или задавайте начальное значение через `defaultValue`. `ref` указывает на нативный элемент. Ошибка имеет приоритет над подсказкой. Отключение поля сохраняет ввод.
- У `Input`, `Textarea` и `Select` проп `reserveMessage` оставляет одну строку под подсказку или ошибку. Пустая строка скрыта от скринридера. По умолчанию место не резервируется.
- У групп передавайте уникальные значения вариантов, общее имя и выбранное значение. В `onChange` группы сохраняют исходный тип числа или строки.
- У `Input` и `Textarea` необязательный нативный проп `placeholder` принимает готовую строку. Для `Select` передайте первым дочерним элементом `<option value="" disabled hidden>{placeholder}</option>` и задайте пустое начальное значение. Подпись `label` остаётся видимой.
- Для формы используйте `Select`, для списка действий и ссылок — `Dropdown`. Меню закрывается по Escape, по действию и при выходе фокуса. Escape возвращает фокус на кнопку. Внутри диалога первое нажатие закрывает только меню.
- `Accordion` использует нативные `details`. По умолчанию раскрывается один раздел. Для нескольких открытых разделов передайте `multiple`.
- Родитель управляет `open` и `onClose` диалога. Браузер отвечает за модальность и восстановление фокуса.
- Клик по фону закрывает `Dialog`, только если нажатие и отпускание одного указателя произошли снаружи окна. Выделение текста за границу окна и отменённый жест сохраняют форму открытой. Крестик и Escape работают независимо.

## Разработка

Для каждого публичного элемента выделите папку, файл реализации и `types.ts`. Общие контракты нескольких элементов можно хранить возле общего компонента. Например, [RadioGroup](Fields/RadioGroup/RadioGroup.tsx) использует [свой контракт](Fields/RadioGroup/types.ts) и [общий контракт групп](Fields/Options/types.ts). Проверяйте внешний вид, клавиатуру, фокус, доступные имена и исходные типы значений при замене реализации.

Держите состояние в ближайшем компоненте, который им управляет. Выносите поведение в локальный хук, если для него нужны подписки или синхронизация с DOM. В качестве примеров см. [useDropdown](Dropdown/useDropdown.ts) и [useModalDialog](Dialog/useModalDialog.ts). Для общих классов используйте [useStyleMap](../styles/useStyleMap.ts).

При добавлении элемента экспортируйте его с типами из `index.ts`, покажите в [галерее](../../dev/UiPage) и проверьте поведение в [тестах](tests). Команды `npm run check` и `npm run test:e2e` запускаются из корня проекта.
