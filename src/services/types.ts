import type { z } from "zod";
import type { Language } from "@/shared/config/routes";
import type { requestSchema, sessionSchema } from "./contracts";

export type Session = z.infer<typeof sessionSchema>;
export type RequestDraft = z.infer<typeof requestSchema>;
export type CreateRequest = RequestDraft & { language: Language };
