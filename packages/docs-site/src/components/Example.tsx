import { Box, View } from "alouette";
import type { ReactNode } from "react";
import { DemoArea } from "./DemoArea.tsx";

export interface ExampleProps {
  /**
   * On the ground of the page rather than in a card: for what is a surface or a
   * panel itself (a card, a pressable row, a `lowered` block).
   */
  bare?: boolean;
  children: ReactNode;
}

/**
 * A component running in the page, over its source: a code block with the
 * `file` of the component, written after it.
 */
export function Example({ bare = false, children }: ExampleProps): ReactNode {
  // An agent reads the source that follows.
  if (import.meta.env.SSG_MD) return null;
  if (bare) {
    return (
      <View className="items-stretch">
        <DemoArea>{children}</DemoArea>
      </View>
    );
  }
  return (
    <Box className="surface items-start">
      <DemoArea>{children}</DemoArea>
    </Box>
  );
}
