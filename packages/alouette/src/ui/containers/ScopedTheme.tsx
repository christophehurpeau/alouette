import { VariableContextProvider } from "nativewind";
import type { ReactNode } from "react";
import { use } from "react";
import type { AlouetteScopedTheme } from "../../core/AlouetteConfig";
import { NativeThemeVariablesContext } from "../../core/NativeThemeVariablesContext";
import { ThemeContext, resolveTheme } from "../../core/ThemeContext";
import { useSystemColorMode } from "../../core/useSystemColorMode";

export interface ScopedThemeProps {
  /**
   * Full theme name, e.g. "light", "dark_danger", or "system" / "system_brand"
   * to follow the OS setting.
   */
  theme: AlouetteScopedTheme;
  children?: ReactNode;
}

/**
 * Applies a theme to its subtree, by its full name. It renders nothing that
 * takes part in the layout. Prefer an `accent` prop or an `AccentScope` to
 * change the accent only.
 */
export function ScopedTheme({ theme, children }: ScopedThemeProps): ReactNode {
  // The theme's resolved variables go through NativeWind's context, where the web
  // build sets a className (`ScopedTheme.web.tsx`). `system` resolves through
  // `useColorScheme`: native has no prerender to match. `ThemeContext` records
  // the name for `AccentScope`.
  const themeVariables = use(NativeThemeVariablesContext);
  const systemMode = useSystemColorMode();
  return (
    <ThemeContext value={theme}>
      <VariableContextProvider
        value={themeVariables[resolveTheme(theme, systemMode)]}
      >
        {children}
      </VariableContextProvider>
    </ThemeContext>
  );
}
