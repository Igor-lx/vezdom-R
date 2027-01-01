import type { ProfileActions } from "./types";

const editProfile = { kind: "provider.profile.edit", target: "profile" } as const;
export const profileActions = {
  absent: null,
  incomplete: { ...editProfile, label: "profile.incomplete", tone: "error" },
  approved: { ...editProfile, label: "profile.approved", tone: "success" },
  pending: { ...editProfile, label: "profile.pending", tone: "warning" },
  suspended: { kind: "support.contact", label: "profile.suspended", tone: "error" },
} as const satisfies ProfileActions;
export const profileStatuses = [
  profileActions.approved,
  profileActions.pending,
  profileActions.incomplete,
  profileActions.suspended,
] as const;
