import type { ComponentPropsWithRef } from "react";
import type { StyleProps } from "@/shared/styles";

export type CardProps = ComponentPropsWithRef<"div"> & StyleProps<"root">;
