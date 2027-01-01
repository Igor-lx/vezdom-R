import type { StyleProps } from "@/shared/styles";
import type { PageProps } from "../types";

export type ProviderProfilePageProps = PageProps &
  StyleProps<"content" | "preview" | "submit" | "failure">;
