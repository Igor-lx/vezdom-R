import { createContext } from "react";
import type { GuestAccess, SessionActionsValue } from "./types";

// Only the header needs the account controls. Page prompts only need guest actions.
export const SessionActionsContext = createContext<SessionActionsValue>(null);
export const GuestAccessContext = createContext<GuestAccess>(null);
