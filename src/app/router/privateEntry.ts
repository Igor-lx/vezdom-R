// This marker belongs to one browser history entry. It can only select a
// fallback after access has been denied, never grant access or supply a URL.
export function wasOpened(key: string) {
  return typeof window !== "undefined" && window.history.state?.vezdomOpened === key;
}

export function rememberOpened(key: string) {
  if (wasOpened(key)) return;
  const { history } = window;
  // Preserve the router's own state. Do not tag an entry if navigation raced
  // the previous screen's render.
  const state = history.state;
  if ((state?.key ?? "default") !== key) return;
  history.replaceState({ ...state, vezdomOpened: key }, "");
}
