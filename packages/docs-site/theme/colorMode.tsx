import { useStorageValue } from "@rspress/core/theme-original";
import { type ColorModePreference, ScopedTheme } from "alouette";
import type { ReactNode } from "react";

// Rspress's own, which also follows it to put the `dark` class on `html`.
const storageKey = "rspress-theme-appearance";

export function useColorModePreference(): [
  ColorModePreference,
  (preference: ColorModePreference) => void,
] {
  const [stored, setStored] = useStorageValue(storageKey, "auto");
  return [
    stored === "light" || stored === "dark" ? stored : "system",
    (preference) => {
      setStored(preference === "system" ? "auto" : preference);
    },
  ];
}

// The prerendered page follows the system. A mode chosen by the reader is set
// on the theme's element as it is parsed, before the first paint.
const applyStoredMode = `((theme) => {
  try {
    const mode = localStorage.getItem(${JSON.stringify(storageKey)});
    if (mode === "light" || mode === "dark") theme.className = theme.dataset.theme = mode;
  } catch {}
})(document.currentScript.parentElement)`;

export interface ColorModeScopeProps {
  children: ReactNode;
}

export function ColorModeScope({ children }: ColorModeScopeProps): ReactNode {
  const [preference] = useColorModePreference();
  return (
    <ScopedTheme theme={preference}>
      <script dangerouslySetInnerHTML={{ __html: applyStoredMode }} />
      {children}
    </ScopedTheme>
  );
}
