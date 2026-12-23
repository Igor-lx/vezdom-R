import type { Profile } from "./data/types";
import type { RequestDraft } from "@/services/types";
export type Identified = { id: string };
export type StoredRequest = Identified & { owner: Profile; data: RequestDraft };
export type Listener = () => void;
