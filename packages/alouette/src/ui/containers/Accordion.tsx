import { type ReactNode, useMemo } from "react";
import { twMerge } from "../../core/twMerge";
import { useControllableNullable } from "../../core/useControllableNullable";
import { useControllableValues } from "../../core/useControllableValues";
import { View } from "../primitives/View";
import {
  AccordionContextProvider,
  type AccordionContextValue,
  type AccordionHeadingLevel,
} from "./AccordionContext";
import { Box } from "./Box";

interface AccordionBaseProps {
  /** The `AccordionItem`s. */
  children: ReactNode;
  /**
   * Heading level of the items' headers, one below the heading the accordion
   * sits under. Defaults to 3.
   */
  level?: AccordionHeadingLevel;
  /** Disables every item: what is expanded stays expanded. */
  disabled?: boolean;
  /**
   * Restyles the card holding the items: `surface-flat p-0` for an accordion
   * inside a card.
   */
  className?: string;
}

/** One item expanded at a time: expanding another closes it. */
export interface AccordionProps extends AccordionBaseProps {
  type?: "single";
  /** Controlled expanded item; `null` is none. */
  value?: string | null;
  /** Initially expanded item for uncontrolled usage. */
  defaultValue?: string | null;
  /** Called with `null` when the expanded item is closed (`collapsible`). */
  onValueChange?: (value: string | null) => void;
  /**
   * Lets a press on the expanded item's header close it. Without it, an item
   * once expanded only closes as another one expands.
   */
  collapsible?: boolean;
}

/** Any number of items expanded, each on its own. */
export interface MultipleAccordionProps extends AccordionBaseProps {
  type: "multiple";
  /** Controlled expanded items. */
  values?: readonly string[];
  /** Initially expanded items for uncontrolled usage. */
  defaultValues?: readonly string[];
  onValuesChange?: (values: string[]) => void;
}

interface AccordionFrameProps
  extends
    Pick<AccordionBaseProps, "children" | "className">,
    AccordionContextValue {}

function AccordionFrame({
  values,
  onToggle,
  collapsible,
  disabled,
  level,
  className,
  children,
}: AccordionFrameProps): ReactNode {
  const context = useMemo(
    () => ({ values, onToggle, collapsible, disabled, level }),
    [values, onToggle, collapsible, disabled, level],
  );
  return (
    <AccordionContextProvider value={context}>
      <Box className={twMerge("surface p-0", className)}>
        {/* Every item draws the hairline above it: the first one's is moved
            out of the card, which clips it. */}
        <View className="-mt-px">{children}</View>
      </Box>
    </AccordionContextProvider>
  );
}

function isItemValue(value: string | null | undefined): value is string {
  return typeof value === "string";
}

function SingleAccordion({
  type: _type,
  value: controlledValue,
  defaultValue,
  onValueChange,
  collapsible = false,
  disabled = false,
  level = 3,
  ...props
}: AccordionProps): ReactNode {
  const [value, setValue] = useControllableNullable({
    value: controlledValue,
    defaultValue,
    onValueChange,
    isValid: isItemValue,
  });
  const values = useMemo(() => (value === null ? [] : [value]), [value]);

  return (
    <AccordionFrame
      values={values}
      collapsible={collapsible}
      disabled={disabled}
      level={level}
      onToggle={(item) => {
        if (item !== value) setValue(item);
        else if (collapsible) setValue(null);
      }}
      {...props}
    />
  );
}

function MultipleAccordion({
  type: _type,
  values: controlledValues,
  defaultValues,
  onValuesChange,
  disabled = false,
  level = 3,
  ...props
}: MultipleAccordionProps): ReactNode {
  const [values, onToggle] = useControllableValues({
    values: controlledValues,
    defaultValues,
    onValuesChange,
  });

  return (
    <AccordionFrame
      collapsible
      values={values}
      disabled={disabled}
      level={level}
      onToggle={onToggle}
      {...props}
    />
  );
}

/**
 * A card of titled sections, each expanded or collapsed by its header (the
 * WAI-ARIA accordion pattern). `type="single"` (the default) keeps one expanded
 * at a time, `type="multiple"` any number. A lone collapsible content is a
 * `Disclosure`.
 */
export function Accordion(
  props: AccordionProps | MultipleAccordionProps,
): ReactNode {
  return props.type === "multiple" ? (
    <MultipleAccordion {...props} />
  ) : (
    <SingleAccordion {...props} />
  );
}
