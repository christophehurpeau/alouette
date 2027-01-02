import type { ReactNode } from "react";
import { Text } from "../primitives/Text";
import type { MarkReadingOutputProps } from "./markReading";

/**
 * Native: the mark read in words, in the flow under the chart. A panel would
 * cover the marks, and nothing would close it. The chart already announces it.
 */
export function MarkReadingOutput({ text }: MarkReadingOutputProps): ReactNode {
  return (
    <Text aria-hidden className="text-sm">
      {text}
    </Text>
  );
}
