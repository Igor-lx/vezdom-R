import type { StyleProps } from "@/shared/styles";

export type TokenValues = Record<string, string>;
export type FoundationProps = StyleProps<
  "section" | "pair" | "panel" | "row" | "tokens" | "sample" | "note"
>;
export type SamplesProps = FoundationProps & { values: TokenValues };
export type SwatchProps = { name: string; values: TokenValues } & StyleProps<
  "swatch" | "colour" | "note"
>;
export type PaletteProps = SamplesProps &
  StyleProps<"dark" | "brand" | "swatch" | "colour" | "hover" | "messages" | "surface" | "path">;
export type TypographyProps = SamplesProps & StyleProps<"heading" | "scale" | "text">;
export type MetricsProps = SamplesProps & StyleProps<"measure" | "block" | "shapes">;
