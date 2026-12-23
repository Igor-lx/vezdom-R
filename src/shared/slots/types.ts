import type { ReactNode } from "react";
export type Slots<T extends string> = Record<T, ReactNode>;
export interface SlottedComponent {
  slot?: string;
}
