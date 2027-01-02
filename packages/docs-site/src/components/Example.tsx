import { Box } from "alouette";
import type { ReactNode } from "react";

export interface ExampleProps {
  children: ReactNode;
}

/**
 * A component running in the page, over its source: a code block with the
 * `file` of the component, written after it.
 */
export function Example({ children }: ExampleProps): ReactNode {
  // An agent reads the source that follows.
  if (import.meta.env.SSG_MD) return null;
  return <Box className="surface items-start">{children}</Box>;
}
