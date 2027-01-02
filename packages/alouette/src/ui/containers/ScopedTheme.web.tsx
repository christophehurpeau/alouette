import { type ReactNode, use } from "react";
import { ThemeContext } from "../../core/ThemeContext";
import { useMissingAccentWarning } from "../../core/useMissingAccentWarning";
import { TextAncestorContext } from "../primitives/TextAncestorContext";
import type { ScopedThemeProps } from "./ScopedTheme";

export function ScopedTheme({ theme, children }: ScopedThemeProps): ReactNode {
  // Inside a text (an accented nested Text, an inline link) the scope is
  // phrasing content: a <div> there is invalid, and auto-closes a <p>.
  const Element = use(TextAncestorContext) ? "span" : "div";
  useMissingAccentWarning({ theme });
  return (
    <ThemeContext value={theme}>
      <Element
        data-theme={theme}
        className={theme}
        style={{ display: "contents" }}
      >
        {children}
      </Element>
    </ThemeContext>
  );
}
