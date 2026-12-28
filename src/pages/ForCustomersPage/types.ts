import type { StyleProps } from "@/shared/styles";
import type { PageProps } from "../types";

export type ForCustomersPageProps = PageProps &
  StyleProps<"sections" | "roadmap" | "about" | "plainSection" | "questions" | "anchorSlot">;
