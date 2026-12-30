import type { StyleProps } from "@/shared/styles";
import type { PageProps } from "../types";

export type ForProvidersPageProps = PageProps &
  StyleProps<"sections" | "roadmap" | "plainSection" | "join" | "plainQuestions" | "anchorSlot">;
