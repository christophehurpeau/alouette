import { createContext } from "react";

/**
 * Web only: the element the popovers of the nearest dialog render in. `null`
 * until it is mounted, `undefined` outside a dialog, where they render in
 * `document.body`.
 */
export const PortalHostContext = createContext<HTMLElement | null | undefined>(
  undefined,
);
