import type { ComponentPropsWithRef } from "react";
import type { StyleProps } from "@/shared/styles";

export type LabeledDividerProps = ComponentPropsWithRef<"span"> &
  StyleProps<"root"> & { children: string };
