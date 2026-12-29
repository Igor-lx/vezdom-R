import type { SiteLocale } from "@/shared/config/types";
import type { z } from "zod";
import type { Language } from "@/shared/config/routes";
import type { requestSchema, sessionSchema } from "./contracts";

export type SessionResponse = z.infer<typeof sessionSchema>;
export type ConfirmedSession = { locale: SiteLocale; session: SessionResponse };
export type RegistrationIntent = "customer" | "provider";
export type EmailCodeReceipt = { resendAt: number };
export type RequestDraft = z.infer<typeof requestSchema>;
export type CreateRequest = RequestDraft & { language: Language; session_revision: number };
