import { ChevronLeft, ChevronRight } from "lucide-react";
import { memo, useId, useMemo, useRef, type KeyboardEvent } from "react";
import { useIsomorphicLayoutEffect } from "@/shared/hooks";
import { Button } from "../Button";
import { Select } from "../Fields";
import { inBounds, monthOf, monthOptions, monthWeeks, moveDay } from "./calendar";
import type { MonthProps } from "./types";

// The end calendar follows the start view, but navigation in the end calendar is independent.
export const Month = memo(function Month({
  kind,
  range,
  cursor,
  onNavigate,
  onSelect,
  onClear,
  locale,
  ...calendar
}: MonthProps) {
  const { labels, today, min, max, classes: s } = calendar;
  const end = kind === "end";
  const inactive = end && !range;
  const selected = range?.[kind];
  const focusDay = useRef<HTMLButtonElement>(null);
  const moving = useRef(false);
  const titleId = useId();
  const month = monthOf(cursor);
  const weeks = monthWeeks(month);
  const months = monthOptions(calendar);
  // Browsing before an existing start must not make an earlier end date selectable.
  const previewOnly = month < monthOf(min);
  if (previewOnly) months.unshift(month);
  const { monthName, weekday, fullDate, shortDate } = useMemo(
    () => ({
      monthName: new Intl.DateTimeFormat(locale, { month: "long" }),
      weekday: new Intl.DateTimeFormat(locale, { weekday: "short" }),
      fullDate: new Intl.DateTimeFormat(locale, { dateStyle: "full" }),
      shortDate: new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
    }),
    [locale],
  );

  useIsomorphicLayoutEffect(() => {
    if (moving.current) {
      focusDay.current?.focus();
      moving.current = false;
    }
  }, [cursor]);

  function showMonth(date: Date) {
    if (selected && +monthOf(selected) === +date) onNavigate(selected);
    else onNavigate(date < min ? min : date);
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, date: Date) {
    const next = moveDay(date, event.key);
    if (!next) return;
    event.preventDefault();
    const target = next < min ? min : next > max ? max : next;
    if (+target === +date) return;
    moving.current = true;
    onNavigate(target);
  }

  return (
    <section className={s.month} aria-labelledby={titleId}>
      <div className={s.heading}>
        <span id={titleId}>{labels[kind]}</span>
        {selected && <span className={s.subtitle}>{shortDate.format(selected)}</span>}
        {end && !selected && <span className={s.optional}>{labels.optional}</span>}
      </div>
      <div className={s.toolbar}>
        <Button
          variant="text"
          className={s.arrow}
          aria-label={labels.previous}
          icon={<ChevronLeft size={18} />}
          disabled={inactive || month <= min}
          onClick={() => showMonth(monthOf(month, -1))}
        />
        <Select
          label={labels.month}
          classNames={{ root: s.monthSelect }}
          disabled={inactive}
          value={month.getTime()}
          onChange={(event) => showMonth(new Date(Number(event.target.value)))}
        >
          {months.map((date) => (
            <option
              key={date.getTime()}
              value={date.getTime()}
              disabled={previewOnly && date === month}
            >
              {monthName.format(date)} {date.getFullYear()}
            </option>
          ))}
        </Select>
        <Button
          variant="text"
          className={s.arrow}
          aria-label={labels.next}
          icon={<ChevronRight size={18} />}
          disabled={inactive || monthOf(month, 1) > max}
          onClick={() => showMonth(monthOf(month, 1))}
        />
      </div>
      <table aria-labelledby={titleId}>
        <thead>
          <tr>
            {weeks[0]?.map((date) => (
              <th key={date.getDay()} scope="col">
                {weekday.format(date)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week[0]?.getTime()} className={s.week}>
              {week.map((date) => {
                const outside = date.getMonth() !== month.getMonth();
                const current = +date === +cursor;
                const between = range?.end && date > range.start && date < range.end;
                return (
                  <td key={date.getTime()} data-between={(between && !outside) || undefined}>
                    {outside ? (
                      <span aria-hidden="true">{date.getDate()}</span>
                    ) : (
                      <Button
                        variant="text"
                        className={s.day}
                        disabled={inactive || !inBounds(date, calendar)}
                        ref={current ? focusDay : undefined}
                        tabIndex={current ? 0 : -1}
                        aria-label={fullDate.format(date)}
                        aria-pressed={selected?.getTime() === +date}
                        data-boundary={
                          range?.[end ? "start" : "end"]?.getTime() === +date || undefined
                        }
                        aria-current={+date === +today ? "date" : undefined}
                        onKeyDown={(event) => navigate(event, date)}
                        onClick={() => onSelect(date)}
                      >
                        {date.getDate()}
                      </Button>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {selected && (
        <Button
          variant="text"
          className={s.clear}
          aria-label={end ? labels.clearEnd : labels.clearRange}
          onClick={() => {
            focusDay.current?.focus();
            onClear();
          }}
        >
          {labels.clear}
        </Button>
      )}
    </section>
  );
});
