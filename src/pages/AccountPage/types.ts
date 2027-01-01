import type { StyleProps } from "@/shared/styles";
import type { PageProps } from "../types";
export type RequestListProps = StyleProps<"list" | "row" | "city" | "status">;
export type AccountPageProps = PageProps & RequestListProps & StyleProps<"requests">;
