import { Fragment, type ReactNode, use } from "react";
import { twMerge } from "../../core/twMerge";
import { useIsApplePlatform } from "../../core/useIsApplePlatform";
import { Icon } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { TextAncestorContext } from "../primitives/TextAncestorContext";
import { View } from "../primitives/View";
import { kbdSymbolIcons, kbdSymbolStroke } from "./kbdSymbolIcons";
import {
  type KbdKey,
  type KbdKeyLabels,
  type KbdSymbol,
  resolveKbdKey,
} from "./resolveKbdKey";

export type KbdPlatform = "apple" | "other";

interface KbdBaseProps {
  /** Applied to each key cap. */
  className?: string;
}

export interface KbdKeyProps extends KbdBaseProps {
  /** The text of one key, shown as it is: `Esc`, `F5`. */
  children: ReactNode;
  keys?: never;
  platform?: never;
  keyLabels?: never;
}

export interface KbdShortcutProps extends KbdBaseProps {
  /**
   * The keys pressed together, one cap each. The names of `KeyboardEvent.key`
   * (`Shift`, `Alt`, `Enter`, `ArrowUp`…) and `Mod` are drawn as the platform
   * prints them; any other string is the text of the key.
   */
  keys: readonly KbdKey[];
  /** The keyboard to draw the keys of. Defaults to the user's own. */
  platform?: KbdPlatform;
  /**
   * Translated names of the keys: read aloud in place of a symbol, and shown
   * on a platform that prints the name.
   */
  keyLabels?: KbdKeyLabels;
  children?: never;
}

export type KbdProps = KbdKeyProps | KbdShortcutProps;

interface KeyCapProps {
  className?: string;
  children: ReactNode;
}

// Native has no `white-space`: a shortcut inside a text stays on one line by
// holding no space that can break.
const noBreakSpace = "\u00A0";

// An inline Text draws neither border, radius nor padding on native, and a View
// inside a text sits on its baseline and grows the line: the cap is reduced to
// its ground, padded with spaces. `lowered` is the one ground that stands out of
// `highlight` (a menu, a dialog) in both modes.
function InlineKeyCap({ className, children }: KeyCapProps): ReactNode {
  return (
    <Text className={twMerge("bg-lowered text-sharp", className)}>
      {"\u202F"}
      {children}
      {"\u202F"}
    </Text>
  );
}

interface KeyCapWithSymbolProps {
  className?: string;
  symbol?: KbdSymbol;
  children: ReactNode;
}

// A View hands no ink nor font down to what it holds.
const isTextClass = (name: string): boolean => /^(?:font|text)-/.test(name);

// `text-*` is also a size or an alignment: only an ink replaces another one.
const isInkClass = (name: string): boolean =>
  name.startsWith("text-") && twMerge("text-sharp", name) === name;

function KeyCap({
  className = "",
  symbol,
  children,
}: KeyCapWithSymbolProps): ReactNode {
  const classNames = className.split(/\s+/);
  const SymbolIcon = symbol && kbdSymbolIcons[symbol];

  return (
    <View
      className={twMerge(
        "min-h-[24px] min-w-[24px] shrink flex-row items-center justify-center rounded-[6px] border border-b-2 border-border-muted bg-surface px-[5px] shadow-s",
        className,
      )}
    >
      {SymbolIcon ? (
        <Icon
          icon={<SymbolIcon {...kbdSymbolStroke} />}
          size={14}
          className={classNames.findLast(isInkClass)}
        />
      ) : (
        <Text
          numberOfLines={1}
          className={twMerge("shrink text-sm", classNames.filter(isTextClass))}
        >
          {children}
        </Text>
      )}
    </View>
  );
}

/**
 * A key of the keyboard, or a shortcut with one cap per key, to show in a
 * sentence or at the end of a row. Display only: it binds nothing.
 *
 * Web renders `<kbd>` elements sized by the text around them. On native, a
 * `Kbd` inside a `Text` is a tinted run of that text naming its keys, because
 * an inline Text can carry no accessible name for a symbol.
 */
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
  const resolvedKeys = keys?.map((key) =>
    resolveKbdKey(key, isApple, keyLabels),
  );

  if (hasTextAncestor) {
    if (!resolvedKeys) {
      return <InlineKeyCap className={className}>{children}</InlineKeyCap>;
    }
    return resolvedKeys.map(({ label }, index) => (
      // The keys of a shortcut have no identity but their place.
      // oxlint-disable-next-line react/no-array-index-key
      <Fragment key={index}>
        {index === 0 ? null : noBreakSpace}
        <InlineKeyCap className={className}>
          {label.replaceAll(" ", noBreakSpace)}
        </InlineKeyCap>
      </Fragment>
    ));
  }

  if (!resolvedKeys) {
    return (
      <View className="flex-row">
        <KeyCap className={className}>{children}</KeyCap>
      </View>
    );
  }
  return (
    <View
      accessible
      aria-label={resolvedKeys.map(({ label }) => label).join(" ")}
      className="flex-row gap-[2px]"
    >
      {resolvedKeys.map(({ label, symbol }, index) => (
        // oxlint-disable-next-line react/no-array-index-key
        <KeyCap key={index} className={className} symbol={symbol}>
          {label}
        </KeyCap>
      ))}
    </View>
  );
}
