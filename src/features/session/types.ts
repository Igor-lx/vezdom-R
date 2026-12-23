import type { Cabinet, LogoutScope } from "@/entities/session";
import type { StyleProps } from "@/shared/styles";

export type SessionControlProps = StyleProps<"root" | "name" | "logout" | "link" | "history">;

export type AccountControl =
  | { kind: "guest"; showHistory: boolean }
  | { kind: "direct"; target: Cabinet; scope: LogoutScope }
  | { kind: "menu"; targets: Cabinet[]; scope: LogoutScope };

export type LogoutButtonProps = { scope: LogoutScope } & StyleProps<"logout">;
