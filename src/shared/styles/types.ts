export type StyleMap = Record<string, string>;
export type StyleSource<T extends StyleMap> = Partial<T> | null | undefined;
export type MergedStyles<T extends StyleMap> = Partial<T>;
export type ClassNames<Part extends string> = Partial<Record<Part, string>>;
export type StyleProps<Part extends string> = { classNames?: ClassNames<Part> };
