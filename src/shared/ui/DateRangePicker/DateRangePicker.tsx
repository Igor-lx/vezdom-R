import { CalendarDays, Trash2 } from "lucide-react";
import { useCallback, useId, useRef, useState } from "react";
import { useStyleMap } from "@/shared/styles";
import { Button } from "../Button";
import { dayOf, initialRange, monthOf, withStart } from "./calendar";
import { Month } from "./Month";
import { usePanelPosition } from "./usePanelPosition";
import type { DateRangePickerProps, OpenDate, PanelProps } from "./types";
import styles from "./DateRangePicker.module.scss";

export function DateRangePicker({
  classNames,
  labels,
  locale,
  bounds,
  value,
  onChange,
  disabled,
}: DateRangePickerProps) {
  const id = useId();
  const classes = useStyleMap(styles, classNames);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [today, setToday] = useState<OpenDate>(null);
  function close() {
    panel.current?.hidePopover();
  }
  return (
    <>
      <Button
        ref={trigger}
        className={classes.trigger}
        variant="text"
        aria-label={labels.open}
        aria-haspopup="dialog"
        popoverTarget={id}
        disabled={disabled}
        icon={<CalendarDays size={20} />}
      />
      <div
        id={id}
        ref={panel}
        popover="auto"
        role="dialog"
        tabIndex={-1}
        aria-label={labels.open}
        className={classes.panel}
        data-selection="ui"
        onToggle={(event) =>
          setToday(event.currentTarget.matches(":popover-open") ? dayOf(new Date()) : null)
        }
        onBlur={(event) => {
          if (
            event.relatedTarget &&
            !event.currentTarget.contains(event.relatedTarget) &&
            event.relatedTarget !== trigger.current
          )
            close();
        }}
      >
        {today && (
          <Panel
            {...bounds(today)}
            today={today}
            classes={classes}
            labels={labels}
            locale={locale}
            value={value}
            onChange={onChange}
            trigger={trigger}
            panel={panel}
            close={close}
          />
        )}
      </div>
    </>
  );
}

// Only the open popover owns a draft. Escape and light dismissal discard it.
function Panel({ value, onChange, close, trigger, panel, ...calendar }: PanelProps) {
  const { classes: s, labels, min } = calendar;
  const initial = initialRange(value, calendar);
  const [draft, setDraft] = useState(initial);
  const [startCursor, setStartCursor] = useState(initial?.start ?? min);
  const [endCursor, setEndCursor] = useState(initial?.end ?? initial?.start ?? min);
  usePanelPosition(trigger, panel);

  const selectedStart = draft?.start;
  const selectedEnd = draft?.end;
  const navigateStart = useCallback(
    (date: Date) => {
      setStartCursor(date);
      const month = monthOf(date);
      if (+month === +monthOf(startCursor)) return;
      // Keep the keyboard entry point on an enabled day when returning to the start month.
      setEndCursor(selectedStart && +month === +monthOf(selectedStart) ? selectedStart : date);
    },
    [startCursor, selectedStart],
  );
  const selectStart = useCallback(
    (start: Date) => {
      const range = withStart(start, selectedEnd);
      setDraft(range);
      setStartCursor(start);
      setEndCursor(start);
    },
    [selectedEnd],
  );
  const selectEnd = useCallback((end: Date) => {
    setDraft((current) => current && { start: current.start, end });
    setEndCursor(end);
  }, []);
  const clearEnd = useCallback(() => {
    setDraft((current) => current && { start: current.start });
  }, []);
  const clearRange = useCallback(() => {
    setDraft(undefined);
    setEndCursor(startCursor);
  }, [startCursor]);
  function resetCalendar() {
    setDraft(undefined);
    setStartCursor(min);
    setEndCursor(min);
    panel.current?.scrollTo({ top: 0, behavior: "instant" });
  }
  function apply() {
    onChange(draft);
    close();
  }
  return (
    <>
      <div className={s.months}>
        <Month
          {...calendar}
          kind="start"
          range={draft}
          cursor={startCursor}
          onNavigate={navigateStart}
          onClear={clearRange}
          onSelect={selectStart}
        />
        <Month
          {...calendar}
          kind="end"
          range={draft}
          cursor={endCursor}
          onNavigate={setEndCursor}
          min={selectedStart ?? min}
          onClear={clearEnd}
          onSelect={selectEnd}
        />
      </div>
      <div className={s.footer}>
        <Button
          variant="text"
          size="small"
          className={s.clearRange}
          icon={<Trash2 />}
          aria-label={labels.reset}
          title={labels.reset}
          onClick={resetCalendar}
        />
        <Button size="small" variant="text" onClick={close}>
          {labels.cancel}
        </Button>
        <Button size="small" className={s.apply} disabled={!draft && !initial} onClick={apply}>
          {labels.apply}
        </Button>
      </div>
    </>
  );
}
