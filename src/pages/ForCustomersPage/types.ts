import type { PageProps } from "../types";
import type { StyleProps } from "@/shared/styles";

export type ForCustomersPageProps = PageProps & StyleProps<"example"> & { examplePath?: string };
