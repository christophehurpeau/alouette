import type { ReactNode } from "react";
import { IndeterminateCircularProgress } from "../feedback/CircularProgress";
import { View } from "../primitives/View";

interface SearchListOptionEndProps {
  trailing: ReactNode;
  busy: boolean;
  /** Paces the spinner. */
  expectedDurationMs: number;
}

/**
 * The end of a `SearchList` row. The spinner covers what it replaces, which
 * keeps its room: the rest of the row does not move. Never narrower than the
 * spinner.
 */
export function SearchListOptionEnd({
  trailing,
  busy,
  expectedDurationMs,
}: SearchListOptionEndProps): ReactNode {
  return (
    <View className="min-h-[16px] min-w-[16px] shrink-0 items-end justify-center">
      <View className={busy ? "opacity-0" : undefined}>{trailing}</View>
      {busy ? (
        <View className="absolute inset-y-0 right-0 justify-center">
          <IndeterminateCircularProgress
            loading
            aria-hidden
            size="xs"
            expectedDurationMs={expectedDurationMs}
          />
        </View>
      ) : null}
    </View>
  );
}
