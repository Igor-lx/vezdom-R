// Смена ключа делает прежнее значение недоступным. Сохраняем имена при рефакторинге.
export const storageKeys = {
  analyticsPreference: "vezdom.demo.analytics",
  scrollPositions: "vezdom:scroll-positions",
} as const;
