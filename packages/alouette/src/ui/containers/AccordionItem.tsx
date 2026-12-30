import { type ReactNode, useId } from "react";
import { tv } from "../../core/tv";
import { PressableBox } from "../actions/PressableBox";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { useAccordion } from "./AccordionContext";
import { DisclosureCaret } from "./DisclosureCaret";
import { DisclosurePanel } from "./DisclosurePanel";
import { useAriaDisabledRef } from "./useAriaDisabledRef";

const accordionItemVariants = tv({
  slots: {
    item: "border-t border-border-muted p-xs",
    header:
      "flex-row items-center rounded-xs px-xs py-control-inset min-h-control-md",
    row: "shrink flex-row items-start gap-xs",
    // A line of the title tall, so the glyphs stay on its first line when it
    // wraps.
    glyph: "h-[22px] justify-center",
    // The caret and the icon.
    glyphInk: "",
    title: "shrink font-body-bold text-base",
    // Lined up with what follows the caret, as in a Disclosure (8 + 16 + 8).
    // The right side leaves room inside the clip for the shadow and focus ring
    // of a surface in the content.
    content: "pl-xl pr-xs pt-xxs pb-sm",
  },
  variants: {
    // Expanded, in an accordion that keeps one item expanded: a press does
    // nothing, so the header stops answering it, without looking disabled.
    locked: {
      true: {
        header:
          "cursor-default hover:bg-interactive-soft-pressable active:bg-interactive-soft-pressable active:translate-y-0 aria-disabled:cursor-default aria-disabled:opacity-100",
      },
      false: {},
    },
    disabled: {
      true: { glyphInk: "text-disabled-sharp", title: "text-disabled-sharp" },
      false: { glyphInk: "text-muted", title: "text-sharp" },
    },
  },
});

export interface AccordionItemProps {
  /** Identity of the item in the accordion's `value` / `values`. */
  value: string;
  /**
   * The header's text, which names its button and the section. Inline text
   * content only, strings and nested `Text` / `Code` runs: never a link or
   * another pressable (an interactive element inside a button).
   */
  title: ReactNode;
  /** Before the title, at its size and tint. */
  icon?: SVGIconElement;
  /** The item cannot be expanded, nor collapsed. */
  disabled?: boolean;
  /** Mounted only while the item is expanded. */
  children: ReactNode;
}

/** One section of an `Accordion`: a header that shows or hides its content. */
export function AccordionItem({
  value,
  title,
  icon,
  disabled: itemDisabled = false,
  children,
}: AccordionItemProps): ReactNode {
  const accordion = useAccordion();
  const headerId = useId();
  const contentId = useId();
  const expanded = accordion.values.includes(value);
  const disabled = itemDisabled || accordion.disabled;
  const locked = expanded && !accordion.collapsible && !disabled;
  const headerRef = useAriaDisabledRef(locked);
  const styles = accordionItemVariants({ locked, disabled });

  return (
    <View className={styles.item()}>
      <View role="heading" aria-level={accordion.level}>
        <PressableBox
          ref={headerRef}
          id={headerId}
          variant="soft"
          className={styles.header()}
          disabled={disabled}
          aria-expanded={expanded}
          // Spread, not written as a prop: react-native's types have no
          // `aria-controls`, which react-native-web forwards.
          {...{ "aria-controls": contentId }}
          onPress={() => {
            accordion.onToggle(value);
          }}
        >
          <View className={styles.row()}>
            <View className={styles.glyph()}>
              <DisclosureCaret
                expanded={expanded}
                className={styles.glyphInk()}
              />
            </View>
            {icon ? (
              <View className={styles.glyph()}>
                <Icon icon={icon} size={20} className={styles.glyphInk()} />
              </View>
            ) : null}
            <Text className={styles.title()}>{title}</Text>
          </View>
        </PressableBox>
      </View>
      <DisclosurePanel id={contentId} expanded={expanded}>
        {/* Only while expanded: a collapsed item leaves no empty landmark. */}
        <View
          role="region"
          aria-labelledby={headerId}
          className={styles.content()}
        >
          {children}
        </View>
      </DisclosurePanel>
    </View>
  );
}
