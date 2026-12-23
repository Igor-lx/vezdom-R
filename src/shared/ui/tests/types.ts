import type { JSXElementConstructor } from "react";
import type * as ui from "../index";

type PublicApi = typeof ui;
export type MissingStyleContract = {
  [K in keyof PublicApi]: PublicApi[K] extends JSXElementConstructor<infer Props>
    ? "classNames" extends keyof Props
      ? never
      : K
    : never;
}[keyof PublicApi];
