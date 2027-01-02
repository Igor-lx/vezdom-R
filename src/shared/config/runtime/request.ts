// Ограничения полей заявки общие для формы и проверки контракта.
export const requestLimits = {
  city: 100,
  message: 2400,
  minMessage: 10,
  name: 100,
  contact: 180,
  timing: 160,
  calendarMonthsAhead: 12, // Текущий месяц показывается дополнительно.
  budget: 100,
} as const;

export const paymentOptions = ["cash", "invoice", "discuss"] as const;
export const photoTypes = ["image/jpeg", "image/png", "image/webp"];
export const photoMegabytes = 5;
export const photoBytes = photoMegabytes * 1024 * 1024;
