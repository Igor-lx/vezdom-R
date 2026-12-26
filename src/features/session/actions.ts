import type { SessionAction, SessionControls } from "./types";

export const loadingControls: SessionControls = { kind: "loading" };

// Only static presentation belongs here. Event handlers always come from the current session.
const loading = { label: "loading", loading: true } satisfies SessionAction;
const retry = { label: "retry", retry: true } satisfies SessionAction;
const signIn = { label: "signin", opensDialog: true } satisfies SessionAction;
const signOut = { label: "logout" } satisfies SessionAction;
const retryLogout = { label: "retryLogout", retry: true } satisfies SessionAction;

export function sessionAction(props: SessionControls): SessionAction {
  switch (props.kind) {
    case "loading":
      return loading;
    case "error":
      return { ...retry, onClick: props.onRetry };
    case "guest":
      return { ...signIn, onClick: props.onSignIn };
    case "signedIn":
      return {
        ...(props.failed ? retryLogout : signOut),
        onClick: props.onSignOut,
        loading: props.pending,
      };
  }
}
