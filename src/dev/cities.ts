import type { DemoCities } from "./types";

// The first option is also the default city for an empty mock request.
export const demoCities = {
  montenegro: ["Budva", "Kotor", "Tivat", "Becici"],
} as const satisfies DemoCities;
