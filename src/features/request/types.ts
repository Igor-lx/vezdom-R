import type { Control, UseFormRegister, UseFormSetValue } from "react-hook-form";
import type { CustomerRequest } from "@/services/types";
import type { Currency } from "@/shared/config/types";
import type { StyleProps } from "@/shared/styles";
import type { InputProps } from "@/shared/ui";
import type { useRequestForm } from "./useRequestForm";
import type { ReactNode, Ref } from "react";

type Task = Omit<CustomerRequest, "country" | "request_key">;
export type TaskImage = Task["photo"];
export type RequestFields = Omit<Task, "category" | "currency"> & {
  category: Task["category"] | "";
  currency: Currency;
};
export type RequestFormProps = StyleProps<
  | "root"
  | "fields"
  | "clear"
  | "contacts"
  | "bottom"
  | "required"
  | "submit"
  | "access"
  | "accessLink"
  | "failure"
  | "receipt"
  | "receiptContent"
  | "receiptTitle"
> & { reserveAccessSpace?: boolean };
export type RequestController = ReturnType<typeof useRequestForm>;
export type RequestContextValue = RequestController | null;
export type RequestViewProps = RequestFormProps & { form: RequestController };
export type PreferencesProps = StyleProps<
  "item" | "summary" | "icon" | "content" | "pair" | "title" | "examples"
> & {
  register: UseFormRegister<RequestFields>;
  control: Control<RequestFields>;
  ref: Ref<HTMLDetailsElement>;
  children: ReactNode;
};
export type BudgetFieldsProps = Pick<PreferencesProps, "control" | "register"> &
  StyleProps<"root" | "currency">;
export type TimingFieldProps = Pick<PreferencesProps, "control"> & Pick<InputProps, "classNames">;
export type TaskPhotoProps = StyleProps<
  "root" | "picker" | "caption" | "thumb" | "remove" | "note" | "error"
> & {
  control: Control<RequestFields>;
  setValue: UseFormSetValue<RequestFields>;
};
