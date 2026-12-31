import { Box, View } from "alouette";
import type { ReactNode } from "react";
import { HighlightedCode } from "./HighlightedCode.tsx";

export interface ExampleProps {
  /** The example's file, imported with `?raw`: what runs is what is shown. */
  source: string;
  children: ReactNode;
}

/** A live example over the source file it is rendered from. */
export function Example({ source, children }: ExampleProps): ReactNode {
  return (
    <Box className="surface gap-m">
      <View className="items-start">{children}</View>
      <HighlightedCode variant="flat" language="tsx">
        {source.trim()}
      </HighlightedCode>
    </Box>
  );
}
