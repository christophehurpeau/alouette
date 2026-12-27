import { type ReactNode, useState } from "react";
import type { PortalHostProps } from "./PortalHost";
import { PortalHostContext } from "./PortalHostContext";

/**
 * Where the popovers opened inside a dialog render: in its panel, rather than
 * in `document.body`. react-native-web's `Modal` takes back any focus that
 * lands outside its own DOM, so a calendar or a filter in `body` would lose it
 * as it opens, to the dialog's close button. An `aria-modal` panel also hides
 * what is outside it from assistive tech.
 *
 * The host has no size: it is the origin its popovers are placed from, above
 * the content of the panel.
 */
export function PortalHost({ children }: PortalHostProps): ReactNode {
  const [host, setHost] = useState<HTMLElement | null>(null);
  return (
    <PortalHostContext value={host}>
      {children}
      <div ref={setHost} className="absolute left-0 top-0 z-[10000]" />
    </PortalHostContext>
  );
}
