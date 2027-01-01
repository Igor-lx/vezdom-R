import type { Country } from "@/shared/config/types";
import type { z } from "zod";
import type { Language } from "@/shared/config/routes";
import type { customerRequestSchema, requestSchema, sessionSchema } from "./contracts";

export type SessionResponse = z.infer<typeof sessionSchema>;
export type DataScope = { country: Country; owner: string; revision: number };
export type ResolvedDataScope = DataScope | null;
export type PrivateSource = "requests" | "bookings";
export type AccessOperation = "signIn" | "register";
export type VerificationResult = VerifiedIdentity | null;
export type VerifiedIdentity = {
  known: boolean;
  method: "telegram" | "email";
  label: string;
  commit: (operation: AccessOperation, intent: RegistrationIntent) => boolean;
};
export type RegistrationIntent = "customer" | "provider";
export type EmailCodeReceipt = { resendAt: number };
export type CustomerRequest = z.infer<typeof customerRequestSchema>;
export type RequestDraft = z.infer<typeof requestSchema> | CustomerRequest;
export type CreateRequest = RequestDraft & { language: Language; session_revision: number };
export type NewRequest =
  | Omit<CustomerRequest, "country" | "request_key">
  | Pick<RequestDraft, "message" | "category" | "city">;
