import type { ReactNode } from "react";

export interface PortalClickBoundaryProps {
  children?: ReactNode;
}

/**
 * Keeps a click inside portaled content from pressing a pressable that renders
 * the portal, see `PortalClickBoundary.web.tsx`. Native presses go through the
 * responder system instead, so this renders its children as they are.
 */
export function PortalClickBoundary({
  children,
}: PortalClickBoundaryProps): ReactNode {
  return children;
}
