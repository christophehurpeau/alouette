import { type ReactNode, useEffect } from "react";
import { AccessibilityInfo, Platform } from "react-native";
import type { Accent } from "../../core/AlouetteConfig";
import { tv } from "../../core/tv";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { IndeterminateCircularProgress } from "./CircularProgress";
import { loadingOverlayTimingsMs, useDelayedBusy } from "./useDelayedBusy";
import { useInertContent } from "./useInertContent";

// Pace of the ring for a caller that gave no `expectedDurationMs`: a load that
// outlasts the delay is counted in seconds.
const unknownLoadingDurationMs = 1000;

const loadingOverlayVariants = tv({
  slots: {
    root: "relative",
    // Fills a root the caller sized, without sizing one it did not. The only
    // focus it ever holds is the one parked on it.
    region: "shrink grow outline-solid outline-0",
    content: "shrink grow transition-opacity duration-fade",
    mark: "absolute inset-0 z-10",
    // Centered in a short region, near the top of a tall one, where it follows
    // the scroll on web.
    markSlot: "h-full max-h-[240px] flex-center web:sticky web:top-0",
    // Its own ground, so the ring reads over any content.
    disc: "rounded-full bg-highlight p-xxs shadow-m transition-opacity duration-fade",
  },
  variants: {
    busy: {
      true: { content: "opacity-60", disc: "opacity-100" },
      false: { content: "opacity-100", disc: "opacity-0" },
    },
  },
});

export interface LoadingOverlayProps {
  /** Whether the content is being refreshed. */
  loading: boolean;
  /** What is going on ("Loading results"), announced once the region is busy. */
  label: string;
  /** How long `loading` must last before anything shows. */
  delayMs?: number;
  /** How long the region stays busy at least, once it is. */
  minDurationMs?: number;
  /** The order of magnitude, in ms, the refresh takes: the pace of the ring. */
  expectedDurationMs?: number;
  accent?: Accent;
  /** Sizes the region. */
  className?: string;
  /** Always rendered: refreshing keeps its state and its scroll. */
  children: ReactNode;
}

/**
 * Keeps content that is already there in place while it refreshes: dimmed,
 * inert and marked busy, only once `loading` has lasted `delayMs`. A focus held
 * inside is given back when the refresh ends.
 */
export function LoadingOverlay({
  loading,
  label,
  delayMs = loadingOverlayTimingsMs.delay,
  minDurationMs = loadingOverlayTimingsMs.minDuration,
  expectedDurationMs = unknownLoadingDurationMs,
  accent,
  className,
  children,
}: LoadingOverlayProps): ReactNode {
  const busy = useDelayedBusy(loading, { delayMs, minDurationMs });
  const { regionRef, contentRef, contentProps } = useInertContent(busy);
  const styles = loadingOverlayVariants({ busy });

  useEffect(() => {
    // `aria-live` announces on web and Android only.
    if (busy && Platform.OS === "ios") {
      AccessibilityInfo.announceForAccessibility(label);
    }
  }, [busy, label]);

  return (
    <View className={styles.root({ className })}>
      <View
        ref={regionRef}
        aria-busy={loading || busy}
        className={styles.region()}
      >
        <View ref={contentRef} {...contentProps} className={styles.content()}>
          {children}
        </View>
      </View>
      <View aria-hidden pointerEvents="none" className={styles.mark()}>
        <View className={styles.markSlot()}>
          <View className={styles.disc()}>
            <IndeterminateCircularProgress
              loading={busy}
              expectedDurationMs={expectedDurationMs}
              accent={accent}
              size="sm"
            />
          </View>
        </View>
      </View>
      {/* Outside the busy region, whose changes assistive tech may hold back. */}
      <View role="status" aria-live="polite" className="absolute">
        {busy ? <Text className="sr-only">{label}</Text> : null}
      </View>
    </View>
  );
}
