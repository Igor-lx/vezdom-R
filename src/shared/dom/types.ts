export type SizeBinding = {
  element: Element;
  property: `--${string}`;
  measure: "borderHeight" | "contentWidth";
};
