import type { RefObject } from "react";
import type { ClassNames, StyleProps } from "@/shared/styles";

export type DateRange = { start: Date; end?: Date };
export type OpenDate = Date | null;
export type CalendarBounds = { min: Date; max: Date };
type CalendarPart =
  | "trigger"
  | "panel"
  | "months"
  | "month"
  | "heading"
  | "subtitle"
  | "optional"
  | "toolbar"
  | "arrow"
  | "monthSelect"
  | "week"
  | "day"
  | "footer"
  | "clear"
  | "clearRange"
  | "apply";
type CalendarLabels = {
  open: string;
  start: string;
  end: string;
  optional: string;
  month: string;
  previous: string;
  next: string;
  clear: string;
  reset: string;
  clearRange: string;
  clearEnd: string;
  cancel: string;
  apply: string;
};
export type DateRangePickerProps = StyleProps<CalendarPart> & {
  locale: string;
  labels: CalendarLabels;
  value?: DateRange;
  onChange: (range?: DateRange) => void;
  bounds: (today: Date) => CalendarBounds;
  disabled?: boolean;
};
export type CalendarContext = Pick<DateRangePickerProps, "labels" | "locale"> &
  CalendarBounds & {
    today: Date;
    classes: ClassNames<CalendarPart>;
  };
export type MonthProps = CalendarContext & {
  kind: "start" | "end";
  cursor: Date;
  onNavigate: (date: Date) => void;
  range?: DateRange;
  onSelect: (date: Date) => void;
  onClear: () => void;
};
export type PanelProps = CalendarContext &
  Pick<DateRangePickerProps, "value" | "onChange"> & {
    close: () => void;
    trigger: RefObject<HTMLButtonElement | null>;
    panel: RefObject<HTMLDivElement | null>;
  };
