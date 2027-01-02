import { Box } from "alouette";
import type { ReactNode } from "react";

export interface ScreenFrameProps {
  children: ReactNode;
}

/**
 * What fills a screen (a shell, a screen container), run in the page: the
 * height it takes, and an edge around it. Written in the page, so the source
 * shown is that of the screen alone.
 */
export function ScreenFrame({ children }: ScreenFrameProps): ReactNode {
  return <Box className="surface-flat h-[480px] p-0">{children}</Box>;
}
