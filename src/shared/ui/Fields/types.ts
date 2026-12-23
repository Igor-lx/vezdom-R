import type { ComponentPropsWithRef, ReactNode } from "react";
import type { ClassNames } from "@/shared/styles";

type FieldPart = "root" | "label" | "control" | "error" | "hint";
export type FieldProps<Extra extends string = never> = {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  classNames?: ClassNames<FieldPart | Extra>;
};
export type InputProps = FieldProps & ComponentPropsWithRef<"input">;
export type TextareaProps = FieldProps & ComponentPropsWithRef<"textarea">;
export type SelectProps = FieldProps<"wrapper" | "icon"> &
  Omit<ComponentPropsWithRef<"select">, "multiple" | "size">;

export type ChoiceProps = Omit<ComponentPropsWithRef<"input">, "type" | "children"> & {
  label: ReactNode;
  classNames?: ClassNames<"root" | "control" | "label">;
};

export type ChoiceValue = string | number;
export type ChoiceOption<T extends ChoiceValue> = {
  value: T;
  label: ReactNode;
  disabled?: boolean;
};
export type GroupProps<T extends ChoiceValue> = {
  name: string;
  legend: ReactNode;
  disabled?: boolean;
  options: readonly ChoiceOption<T>[];
  classNames?: ClassNames<"root" | "legend" | "option" | "control" | "label">;
};
export type CheckboxGroupProps<T extends ChoiceValue> = GroupProps<T> & {
  value: readonly T[];
  onChange: (next: T[]) => void;
};
export type RadioGroupProps<T extends ChoiceValue> = GroupProps<T> & {
  value: T;
  onChange: (next: T) => void;
};
