// Контакты VEZDOM едины для всех стран оказания услуг.
export const office = {
  phone: "+382 68 414 264",
  email: "info@vezdom.com",
  address: "4. Proleterske bb, Budva, Crna Gora",
  timeZone: "Europe/Podgorica",
} as const;

export const officeEmailLink = "mailto:" + office.email;
