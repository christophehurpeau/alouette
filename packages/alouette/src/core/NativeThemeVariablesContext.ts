import { createContext, use } from "react";
import type {
  AlouetteModeTheme,
  AlouetteTheme,
  BrandRelation,
} from "./AlouetteConfig";

type BrandRelationTheme = `${AlouetteModeTheme}_${BrandRelation}`;
type ThemeVariables = Record<`--${string}`, string>;

/**
 * Resolved CSS-variable map for every theme — the JS mirror of the palette CSS,
 * consumed by `ScopedTheme` (feeds NativeWind's `VariableContextProvider`). This is the shape of `generateTheme(...).themeVariables`.
 *
 * The themes of `brand-near`, `brand-far` and `brand-opposed` are optional: a
 * map generated before 27.13 has none, and still type-checks.
 */
export type ThemeVariablesMap = Partial<
  Record<BrandRelationTheme, ThemeVariables>
> &
  Record<Exclude<AlouetteTheme, BrandRelationTheme>, ThemeVariables>;

/**
 * Holds the active {@link ThemeVariablesMap}. Defaults to the bundled default
 * palette (`themeVariables`) so `ScopedTheme` works with no provider. A
 * BYO-palette app overrides it via `<AlouetteProvider themeVariables={...}>`
 * with its own `generateTheme(...).themeVariables`, keeping JS token reads in
 * sync with its palette CSS.
 */
export const NativeThemeVariablesContext = createContext<ThemeVariablesMap>(
  null as unknown as ThemeVariablesMap,
);

export function useNativeThemeVariables(): ThemeVariablesMap {
  return use(NativeThemeVariablesContext);
}
