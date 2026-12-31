import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import type { Accent } from "../../core/AlouetteConfig";
import { tv } from "../../core/tv";
import { AccentScope } from "../containers/AccentScope";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";

export type ConnectionStateStatus = "connected" | "connecting" | "disconnected";

// How long the green "connected" pill stays fully visible before sliding out.
const connectedHoldMs = 1200;

const connectionStateVariants = tv({
  slots: {
    bar: "absolute inset-x-0 top-0 z-9 h-[2px] bg-emphasis shadow-m transition-transform duration-slide ease-standard",
    pillRow: "absolute inset-x-0 top-[2px] items-center px-m",
    pill: "h-[22px] min-w-[200px] max-w-full justify-center rounded-b-sm bg-emphasis px-sm transition-colors duration-fast",
    label: "text-center text-sm leading-[22px] text-on-emphasis",
  },
  variants: {
    hidden: {
      true: { bar: "-translate-y-[24px]" },
      false: { bar: "translate-y-0" },
    },
  },
});

export interface ConnectionStateProps {
  /** Current connection status, or `null` when unknown (renders nothing). */
  state: ConnectionStateStatus | null;
  /** Force the banner off-screen regardless of `state`. */
  forceHidden?: boolean;
  /** Keep the banner on-screen even when `connected` (for demos/showcases). */
  forceVisible?: boolean;
  /** Label shown in the pill (e.g. "Reconnecting…"), on one line. */
  children: NonNullable<ReactNode>;
}

/**
 * Thin status banner pinned to the top of the screen. It stays hidden while
 * connected and slides down to surface a red pill when connecting or
 * disconnected. On reconnection it turns green and holds for `connectedHoldMs`
 * so the confirmation is legible, then slides back out.
 *
 * The banner is a polite live region: the pill's label is announced when it
 * appears or changes, and the pill is hidden from assistive tech while it is
 * off-screen.
 */
export function ConnectionState({
  state,
  forceHidden,
  forceVisible,
  children,
}: ConnectionStateProps): ReactNode {
  const connected = state === "connected";

  // While `connected`, keep the pill visible for a pause, then slide it out.
  const [hideAfterHold, setHideAfterHold] = useState(false);
  useEffect(() => {
    if (!connected || forceVisible) {
      setHideAfterHold(false);
      return undefined;
    }
    const timer = setTimeout(() => {
      setHideAfterHold(true);
    }, connectedHoldMs);
    return () => {
      clearTimeout(timer);
    };
  }, [connected, forceVisible]);

  const hidden =
    forceHidden || (!forceVisible && (!state || (connected && hideAfterHold)));
  const accent: Accent = connected ? "success" : "danger";
  const styles = connectionStateVariants({ hidden });

  return (
    <AccentScope accent={accent}>
      <View role="status" aria-live="polite" className={styles.bar()}>
        {state ? (
          // Still rendered while hidden, so it slides out with its label.
          <View
            aria-hidden={hidden}
            pointerEvents="box-none"
            className={styles.pillRow()}
          >
            <View className={styles.pill()}>
              <Text numberOfLines={1} className={styles.label()}>
                {children}
              </Text>
            </View>
          </View>
        ) : null}
      </View>
    </AccentScope>
  );
}
