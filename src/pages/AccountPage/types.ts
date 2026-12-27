import type { StyleProps } from "@/shared/styles";
import type { PageProps } from "../types";
export type RequestListProps = StyleProps<"list" | "row" | "city">;
export type AccountPageProps = PageProps & RequestListProps & StyleProps<"requests">;
