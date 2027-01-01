import type { EmailCodeReceipt } from "@/services/types";
import type { PendingEmailCode } from "./data/types";

const demoCode = "123456";
const resendDelayMs = 60_000;
const codeLifetimeMs = 10 * 60_000;
let pending: PendingEmailCode;

// Model the mail service in memory. Reopening the dialog reuses a pending delivery.
export async function requestEmailCode(email: string): Promise<EmailCodeReceipt> {
  const now = Date.now();
  const address = email.toLowerCase();
  if (pending?.address !== address || pending.resendAt <= now) {
    pending = { address, resendAt: now + resendDelayMs, expiresAt: now + codeLifetimeMs };
  }
  return { resendAt: pending.resendAt };
}

export function confirmEmailCode(email: string, code: string) {
  if (
    pending?.address !== email.toLowerCase() ||
    pending.expiresAt <= Date.now() ||
    code !== demoCode
  )
    return false;
  pending = undefined;
  return true;
}
