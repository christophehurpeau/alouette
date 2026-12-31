import { Fragment, type ReactNode, use } from "react";
import { twMerge } from "../../core/twMerge";
import { useIsApplePlatform } from "../../core/useIsApplePlatform";
import { Text } from "../primitives/Text";
import { TextAncestorContext } from "../primitives/TextAncestorContext";
import type { KbdProps } from "./Kbd";
import { kbdSymbolIcons, kbdSymbolStroke } from "./kbdSymbolIcons";
import { type ResolvedKbdKey, resolveKbdKey } from "./resolveKbdKey";

export type {
  KbdKeyProps,
  KbdPlatform,
  KbdProps,
  KbdShortcutProps,
} from "./Kbd";

// Sized in em, so the cap follows the text around it. The negative margin keeps
// the cap out of the height of the line box: it never grows the line it sits in.
// The bottom border is the front side of the key, thicker than the others.
// The minimum width is the height, borders included, so a key of one sign is a
// square.
// A label longer than the line is cut by `overflow-clip`: `hidden` would move the
// baseline of an inline-block to its bottom edge.
const keyCapClassName =
  "inline-block -my-[0.25em] min-w-[calc(1.3em+1px+max(2px,0.15em))] max-w-full overflow-clip text-ellipsis rounded-[0.4em] border border-b-[length:max(2px,0.15em)] border-border-muted bg-surface px-[0.32em] text-center font-body text-[0.85em] leading-[1.3] whitespace-nowrap text-sharp shadow-s [word-spacing:normal]";

interface ResolvedKeyProps {
  resolvedKey: ResolvedKbdKey;
}

function ResolvedKey({
  resolvedKey: { label, symbol },
}: ResolvedKeyProps): ReactNode {
  if (symbol === undefined) return label;
  const SymbolIcon = kbdSymbolIcons[symbol];
  return (
    <span role="img" aria-label={label} className="relative">
      {/* The icon is drawn, the character is what a selection copies. */}
      <span className="sr-only">{symbol}</span>
      <SymbolIcon
        {...kbdSymbolStroke}
        aria-hidden
        className="-mx-[0.25em] inline-block size-[1.15em] align-[-0.225em]"
      />
    </span>
  );
}

// A real space, read and copied as "Ctrl K", but drawn narrower than the one
// between two words: with no font size, only the `word-spacing` of the shortcut
// is left of it.
function KeySeparator(): ReactNode {
  return <span className="text-[0px]"> </span>;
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
    // keys only when it is wider than a full line.
    <kbd className="inline-block max-w-full font-[inherit] whitespace-normal [word-spacing:0.125em]">
      {keys.map((key, index) => (
        // The keys of a shortcut have no identity but their place.
        // oxlint-disable-next-line react/no-array-index-key
        <Fragment key={index}>
          {index === 0 ? null : <KeySeparator />}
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
