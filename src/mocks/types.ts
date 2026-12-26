import type { RequestDraft } from "@/services/types";
export type Identified = { id: string };
export type StoredRequest = Identified & { owner: string; data: RequestDraft };
export type Listener = () => void;
