// Общие параметры запросов. Повтор после ошибки инициирует пользователь.
export const queryDefaults = {
  retry: false,
  refetchOnWindowFocus: false,
} as const;

// При возврате на вкладку обновляем только устаревшую сессию.
// Смена аккаунта сбрасывает кеш сразу, независимо от этого интервала.
export const sessionQueryPolicy = {
  staleTime: 30_000, // мс
  refetchOnWindowFocus: true,
} as const;
