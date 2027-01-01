import type { CatalogIcons } from "./types";

// Контуры в единой системе координат 24 × 24.
export const icons = {
  "home-repair": "M3 11 12 3l9 8M5 10v11h14V10M10 21v-7h4v7",
  "air-conditioning-appliances": "M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7m-12-3L12 7l3-3",
  cleaning: "m10 3 2 6 6 2-6 2-2 6-2-6-6-2 6-2zM18 17l1 2 2 1-2 1-1 2-1-2-2-1 2-1z",
  "property-care": "M14 9a5 5 0 1 0-3 5l2-2 7 7 2-2-7-7z",
  rentals: "M4 3h16v18H4zM8 7h3m2 0h3M8 11h3m2 0h3m-6 10v-6h4v6",
  "moving-delivery":
    "M2 6h12v11H2zM14 10h4l4 4v3h-8M7 19a2 2 0 1 0-4 0 2 2 0 0 0 4 0m13 0a2 2 0 1 0-4 0 2 2 0 0 0 4 0",
  "car-service": "m3 14 3-7h12l3 7M3 14h18v5H3zM6 19v2m12-2v2M6 16h2m8 0h2",
  "car-sale-assistance": "M3 4h9l9 9-8 8-10-10zM7 8h1",
  "residence-visas-documents": "M5 2h9l5 5v15H5zM14 2v6h5M8 12h8m-8 4h6",
  "business-support": "M3 7h18v14H3zM8 7V3h8v4M3 13h18m-11-1h4v3h-4z",
  "staff-recruitment": "M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 21a8 8 0 0 1 16 0m0-12h4m-2-2v4",
  "other-services": "M4 4h16v13H9l-5 4zM8 9h8m-8 4h5",
  "car-rental": "M10 10a6 6 0 1 1 4 4l-2 2H9v3H6v2H3v-4zM17 7h.01",
  tailoring:
    "M8 8l12 12M8 16 20 4M9 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  tutoring: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14M5 9h3m8 0h3",
  nanny:
    "M3 11h18a9 7 0 0 1-18 0Zm9 0V3a8 8 0 0 1 8 8M3 11V8a2 2 0 0 0-2-2M9 20a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm10 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
} as const satisfies CatalogIcons;
