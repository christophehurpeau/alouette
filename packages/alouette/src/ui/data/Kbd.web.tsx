import { Fragment, type ReactNode, use } from "react";
import { twMerge } from "../../core/twMerge";
import { useIsApplePlatform } from "../../core/useIsApplePlatform";
import { Text } from "../primitives/Text";
import { TextAncestorContext } from "../primitives/TextAncestorContext";
import type { KbdProps } from "./Kbd";
import { type ResolvedKbdKey, resolveKbdKey } from "./resolveKbdKey";

export type {
  KbdKeyProps,
  KbdPlatform,
  KbdProps,
  KbdShortcutProps,
} from "./Kbd";

// Sized in em, so the cap follows the text around it. The negative margin keeps
// the cap out of the height of the line box: it never grows the line it sits in.
// A label longer than the line is cut by `overflow-clip`: `hidden` would move the
// baseline of an inline-block to its bottom edge.
const keyCapClassName =
  "inline-block -my-[0.25em] min-w-[1.7em] max-w-full overflow-clip text-ellipsis rounded-[0.4em] border border-b-2 border-border-muted bg-highlight px-[0.4em] text-center font-body text-[0.85em] pt-px leading-[1.25] whitespace-nowrap text-sharp";

interface ResolvedKeyProps {
  resolvedKey: ResolvedKbdKey;
}

function ResolvedKey({
  resolvedKey: { label, symbol },
}: ResolvedKeyProps): ReactNode {
  if (symbol === undefined) return label;
  return (
    <span role="img" aria-label={label}>
      {symbol}
    </span>
  );
}

export function Kbd({
  className,
  children,
  keys,
  platform,
  keyLabels,
}: KbdProps): ReactNode {
  const hasTextAncestor = use(TextAncestorContext);
  const isAppleDevice = useIsApplePlatform();
  const isApple = platform === undefined ? isAppleDevice : platform === "apple";
  const capClassName = twMerge(keyCapClassName, className);

  const renderedKeys = keys ? (
    // An inline-block moves to the next line as a whole, and wraps between its
    // keys only when it is wider than a full line. A plain space separates the
    // keys: it is read and copied as "Ctrl K".
    <kbd className="inline-block max-w-full font-[inherit] whitespace-normal">
      {keys.map((key, index) => (
        // The keys of a shortcut have no identity but their place.
        // oxlint-disable-next-line react/no-array-index-key
        <Fragment key={index}>
          {index === 0 ? null : " "}
          <kbd className={capClassName}>
            <ResolvedKey resolvedKey={resolveKbdKey(key, isApple, keyLabels)} />
          </kbd>
        </Fragment>
      ))}
    </kbd>
  ) : (
    <kbd className={capClassName}>{children}</kbd>
  );

  return hasTextAncestor ? renderedKeys : <Text>{renderedKeys}</Text>;
}
