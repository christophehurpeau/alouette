import { type ReactNode, useId, useRef, useState } from "react";
import { tv } from "../../core/tv";
import { useControllableChecked } from "../../core/useControllableChecked";
import { PressableBox } from "../actions/PressableBox";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { ClampedParagraph } from "./ClampedParagraph";

const expandableTextVariants = tv({
  slots: {
    // The target is taller than its label: the end of a card would look empty.
    toggleFrame: "-mb-xs",
    // Pulled back by its own padding, so the label starts where the text does.
    toggle:
      "-ml-sm min-h-control-md flex-row items-center self-start rounded-full px-sm",
    // The label of a soft `Button`, which would center one that wraps.
    label:
      "shrink py-control-inset text-left font-body-bold text-sm text-accent underline",
  },
  variants: {
    measured: {
      true: {},
      false: { toggleFrame: "pointer-events-none invisible opacity-0" },
    },
  },
});

export interface ExpandableTextProps {
  /**
   * The text, as in a `Paragraph`: inline content only, strings and nested
   * `Text`, `Code` or `LinkText`.
   */
  children: ReactNode;
  /** Classes for the text (`text-sm text-muted`), as on a `Paragraph`. */
  className?: string;
  /** How many lines show while collapsed. Defaults to 3. */
  numberOfLines?: number;
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  showMoreLabel?: string;
  showLessLabel?: string;
}

/**
 * Prose cut to a few lines, with a button showing the rest: a description, a
 * review, a comment. The button exists only for a text longer than
 * `numberOfLines`. For content behind a label of its own, use `Disclosure`.
 *
 * The cut is visual: a screen reader reads the whole text in both states.
 *
 * Until the text is measured (a prerendered page, a first native frame), the
 * button keeps its place without showing, so a text that needs it never moves
 * what follows; a text that fits then gives the place back.
 */
export function ExpandableText({
  children,
  className,
  numberOfLines = 3,
  expanded: controlledExpanded,
  defaultExpanded,
  onExpandedChange,
  showMoreLabel = "Show more",
  showLessLabel = "Show less",
}: ExpandableTextProps): ReactNode {
  const textId = useId();
  const collapsePressedRef = useRef(false);
  const [expanded, setExpanded] = useControllableChecked({
    checked: controlledExpanded,
    defaultChecked: defaultExpanded,
    onValueChange: onExpandedChange,
  });
  const [overflows, setOverflows] = useState<boolean | undefined>(undefined);
  const measured = overflows !== undefined;
  const styles = expandableTextVariants({ measured });

  return (
    <View>
      <ClampedParagraph
        id={textId}
        className={className}
        numberOfLines={numberOfLines}
        expanded={expanded}
        collapsePressedRef={collapsePressedRef}
        onOverflowChange={setOverflows}
        onExpandRequest={() => {
          setExpanded(true);
        }}
      >
        {children}
      </ClampedParagraph>
      {overflows === false ? null : (
        <View aria-hidden={!measured} className={styles.toggleFrame()}>
          <PressableBox
            accent="neutral"
            variant="soft"
            className={styles.toggle()}
            aria-expanded={expanded}
            // Spread, not written as a prop: react-native's types have no
            // `aria-controls`, which react-native-web forwards.
            {...{ "aria-controls": textId }}
            onPress={() => {
              collapsePressedRef.current = expanded;
              setExpanded(!expanded);
            }}
          >
            <Text className={styles.label()}>
              {expanded ? showLessLabel : showMoreLabel}
            </Text>
          </PressableBox>
        </View>
      )}
    </View>
  );
}
