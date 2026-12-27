import { createContext, useContext } from "react";
import type { VisiblePage } from "./types";
import { resolvePageContext } from "./pageContext";

export const missingPage = { ...resolvePageContext([]), status: "missing" } as const;
export const VisiblePageContext = createContext<VisiblePage>(missingPage);

export function usePageContext() {
  return useContext(VisiblePageContext);
}
