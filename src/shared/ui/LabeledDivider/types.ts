import type { ComponentPropsWithRef, ReactNode } from "react";
import type { StyleProps } from "@/shared/styles";

export type LabeledDividerProps = ComponentPropsWithRef<"span"> &
  StyleProps<"root"> & { children: ReactNode };
