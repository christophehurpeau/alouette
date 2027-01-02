import { useEffect } from "react";
import type { AlouetteScopedTheme } from "./AlouetteConfig";
import { warnMissingAccent } from "./warnMissingAccent";

export interface MissingAccentWarningParams {
  theme: AlouetteScopedTheme;
  /** Whether the `themeVariables` map has no such theme. Web reads the CSS. */
  missing?: boolean;
}

/** Warns, outside production, of an accent the app's palette does not have. */
export function useMissingAccentWarning({
  theme,
  missing = false,
}: MissingAccentWarningParams): void {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" || !missing) return;
    warnMissingAccent(theme);
  }, [theme, missing]);
}
