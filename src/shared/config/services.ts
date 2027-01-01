export const services = [
  {
    slug: "rentals",
    category: "rental",
  },
  {
    slug: "home-repair",
    category: "home",
  },
  {
    slug: "air-conditioning-appliances",
    category: "climate",
  },
  {
    slug: "cleaning",
    category: "cleaning",
  },
  {
    slug: "moving-delivery",
    category: "moving",
  },
  {
    slug: "car-service",
    category: "auto",
  },
  {
    slug: "property-care",
    category: "property-care",
  },
  {
    slug: "residence-visas-documents",
    category: "documents",
  },
  {
    slug: "car-sale-assistance",
    category: "car-sale",
  },
  {
    slug: "business-support",
    category: "business",
  },
  {
    slug: "staff-recruitment",
    category: "staff",
  },
  {
    slug: "tailoring",
    category: "tailoring",
  },
  {
    slug: "tutoring",
    category: "tutoring",
  },
  {
    slug: "nanny",
    category: "nanny",
  },
  {
    slug: "other-services",
    category: "other",
  },
] as const;

export function findService(slug?: string) {
  return services.find((service) => service.slug === slug);
}
