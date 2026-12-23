import type { Country } from "@/shared/config/types";
import type { CityKey } from "@/shared/i18n/types";
import type { StyleProps } from "@/shared/styles";

export type DevLayoutProps = StyleProps<"tools" | "links">;
export type DemoCities = Record<Country, readonly [CityKey, ...CityKey[]]>;
