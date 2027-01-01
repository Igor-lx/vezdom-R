// Адреса HTTP-контракта для клиента и обработчиков демо. Параметры запроса задаёт клиент.
export const API_PREFIX = "/api/";

export const apiEndpoints = {
  session: API_PREFIX + "cabinets",
  becomeProvider: API_PREFIX + "portal/provider",
  submitProviderProfile: API_PREFIX + "portal/provider/profile",
  logout: {
    account: API_PREFIX + "portal/logout",
    company: API_PREFIX + "rentals/logout",
    manager: API_PREFIX + "workflow/admin/logout",
  },
  requests: API_PREFIX + "portal/requests",
  createRequest: API_PREFIX + "service-requests",
  companies: API_PREFIX + "rentals/companies",
  bookings: API_PREFIX + "rentals/mine",
} as const;
