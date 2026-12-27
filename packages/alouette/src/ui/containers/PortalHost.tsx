import type { ReactNode } from "react";

export interface PortalHostProps {
  children: ReactNode;
}

/**
 * Where the popovers opened inside a dialog render, see `PortalHost.web.tsx`.
 * Native presents each of them in a `Modal` of its own, so this renders its
 * children as they are.
 */
export function PortalHost({ children }: PortalHostProps): ReactNode {
  return children;
}
