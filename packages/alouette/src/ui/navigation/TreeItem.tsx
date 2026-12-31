import { CaretRightRegularIcon } from "alouette-icons/phosphor-icons/CaretRight";
import { Children, type ReactNode, use, useId, useState } from "react";
import type { GestureResponderEvent } from "react-native";
import { animationDurationsMs } from "../../animationDurationsMs";
import { tv } from "../../core/tv";
import { PressableBox } from "../actions/PressableBox";
import type { AccentScopeProps } from "../containers/AccentScope";
import { PresenceList } from "../containers/Presence";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import { InteractiveIcon } from "../primitives/InteractiveIcon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { TreeItemCaretPressable } from "./TreeItemCaretPressable";
import { TreeLevelContext, useTreeViewContext } from "./TreeViewContext";

const levelIndentPx = 20;

// The rows are `SidebarNavItem`'s: the `soft` material and its inset focus
// ring, the selected one raised on an `emphasis` chip painted under the row's
// content. The caret keeps its slot on a row without children, so the icons and
// labels of siblings line up; the slot is a control wide, a touch target of its
// own.
const treeItemVariants = tv({
  slots: {
    // The gap between rows is under each one, and not a `gap` on their parent:
    // the last row of a group needs the room for its chip's shadow inside the
    // clip of the collapse animation.
    row: "relative mb-xxs flex-row items-center overflow-visible rounded-sm pr-m min-h-control-md",
    chip: "absolute inset-0 -z-1 rounded-sm transition-opacity duration-fast ease-standard",
    caretSlot: "w-control-md items-center justify-center self-stretch",
    // Icon reads only the tint from its className, so the rotation sits on a
    // wrapping view.
    caretFrame: "transition-transform duration-disclose ease-standard",
    foreground: "transition-[color] duration-fast ease-standard",
    label: "flex-1 select-none text-base",
    // Clips for the height animation. Its sides reach out of the rows, for the
    // shadow of a selected one.
    clip: "-mx-xxs overflow-hidden px-xxs",
  },
  variants: {
    selectable: { true: {}, false: {} },
    selected: {
      true: { chip: "opacity-100" },
      false: { chip: "opacity-0" },
    },
    expanded: {
      true: { caretFrame: "rotate-90" },
      false: { caretFrame: "rotate-0" },
    },
    disabled: {
      true: { chip: "bg-interactive-filled-disabled" },
      false: { chip: "bg-emphasis shadow-s" },
    },
    // The caret's slot already stands apart from what follows it.
    withIcon: { true: { label: "ml-xs" }, false: {} },
    // A row whose press does nothing (a leaf of a tree that only expands)
    // stays reachable by the keyboard, and gives no affordance.
    inert: {
      true: {
        row: "cursor-default hover:bg-transparent active:translate-y-0 active:bg-transparent",
      },
      false: {},
    },
  },
  compoundVariants: [
    // Without a selection to stand out from, the labels are plain content.
    {
      selectable: false,
      disabled: false,
      class: { foreground: "text-sharp" },
    },
    {
      selectable: true,
      selected: true,
      disabled: false,
      class: { foreground: "text-on-emphasis" },
    },
    {
      selectable: true,
      selected: false,
      disabled: false,
      class: {
        foreground:
          "text-muted group-hover:text-sharp group-focus-visible:text-sharp",
      },
    },
    {
      selected: true,
      disabled: true,
      class: { foreground: "text-disabled-sharp" },
    },
    {
      selected: false,
      disabled: true,
      class: { foreground: "text-disabled-muted" },
    },
  ],
});

export interface TreeItemProps {
  /** Identity of the item in the tree, unique across all its levels. */
  value: string;
  label: string;
  icon?: SVGIconElement;
  /**
   * Replaces `icon` while the row is hovered, focused or pressed, and for as
   * long as it is selected: a duotone twin of `icon`, usually.
   */
  activeIcon?: SVGIconElement;
  /** Accent tinting `activeIcon`, so the glyph changes color as well as weight. */
  activeAccent?: AccentScopeProps["accent"];
  /** The item is neither selected nor toggled; its children stay enabled. */
  disabled?: boolean;
  /**
   * Handles the press of the row instead of the tree, which then neither
   * selects the item (pass a controlled `value`) nor toggles it: the caret and
   * the arrow keys still do.
   */
  onPress?: (event: GestureResponderEvent) => void;
  /** Nested `TreeItem`s. An item given any can be expanded. */
  children?: ReactNode;
}

interface TreeItemGroupProps {
  id: string;
  expanded: boolean;
  clipClassName: string;
  children: ReactNode;
}

/** The sub-items of an item, mounted only while it is expanded. */
function TreeItemGroup({
  id,
  expanded,
  clipClassName,
  children,
}: TreeItemGroupProps): ReactNode {
  const level = use(TreeLevelContext);
  // Children there on the first render are already in place: they animate in
  // only once they have been collapsed.
  const [enterAnimated, setEnterAnimated] = useState(!expanded);
  if (!enterAnimated && !expanded) setEnterAnimated(true);

  return (
    // Hidden as soon as the item is collapsed: its rows stay mounted while
    // they animate out.
    <View aria-hidden={expanded ? undefined : true}>
      <PresenceList
        exitDurationMs={animationDurationsMs.disclose}
        enterClassName={enterAnimated ? "animate-disclose-in" : undefined}
        exitClassName="animate-disclose-out"
        className={clipClassName}
      >
        {expanded ? (
          <View key="children" id={id} role="group">
            <TreeLevelContext value={level + 1}>{children}</TreeLevelContext>
          </View>
        ) : null}
      </PresenceList>
    </View>
  );
}

interface TreePressParams {
  selectable: boolean;
  isParent: boolean;
  select: () => void;
  toggle: () => void;
}

/** What the tree does of a row pressed outside its caret. */
function resolveTreePress({
  selectable,
  isParent,
  select,
  toggle,
}: TreePressParams): (() => void) | undefined {
  if (selectable) return select;
  return isParent ? toggle : undefined;
}

/** An item of a {@link TreeView}, holding its own sub-items as children. */
export function TreeItem({
  value,
  label,
  icon,
  activeIcon,
  activeAccent,
  disabled,
  onPress,
  children,
}: TreeItemProps): ReactNode {
  const {
    value: selectedValue,
    onSelect,
    selectable,
    expandedValues,
    onToggle,
    expandLabel,
    collapseLabel,
    disabled: treeDisabled,
  } = useTreeViewContext();
  const level = use(TreeLevelContext);
  const groupId = useId();

  const isParent = Children.toArray(children).length > 0;
  const expanded = isParent && expandedValues.includes(value);
  const selected = selectable && selectedValue === value;
  const isDisabled = disabled === true || treeDisabled === true;

  const toggle = (): void => {
    onToggle(value);
  };
  const select = (): void => {
    onSelect(value);
  };
  const rowPress =
    onPress ?? resolveTreePress({ selectable, isParent, select, toggle });
  const caretToggles = isParent && !isDisabled && rowPress !== toggle;

  const styles = treeItemVariants({
    selectable,
    selected,
    expanded,
    disabled: isDisabled,
    withIcon: icon !== undefined,
    inert: rowPress === undefined && !isDisabled,
  });

  const caret = isParent ? (
    <View className={styles.caretFrame()}>
      <Icon
        icon={<CaretRightRegularIcon />}
        size={16}
        className={styles.foreground()}
      />
    </View>
  ) : null;

  return (
    <View>
      <PressableBox
        variant="soft"
        role="treeitem"
        // Named by its label alone: `aria-owns` would add the names of the
        // whole subtree.
        aria-label={label}
        aria-expanded={isParent ? expanded : undefined}
        aria-selected={selectable ? selected : undefined}
        aria-disabled={isDisabled}
        disabled={isDisabled}
        accessibilityActions={
          caretToggles
            ? [
                expanded
                  ? { name: "collapse", label: collapseLabel }
                  : { name: "expand", label: expandLabel },
              ]
            : undefined
        }
        onAccessibilityAction={caretToggles ? toggle : undefined}
        // Spread, not written as props: react-native's types have none of
        // them, which react-native-web forwards. `useTreeKeyboard` reads the
        // level and the value, and sets `aria-posinset` and `aria-setsize`.
        {...{
          "aria-level": level,
          "aria-owns": expanded ? groupId : undefined,
          dataSet: { treeValue: value },
        }}
        className={styles.row()}
        // Computed from the depth, which no static class can express.
        style={{ paddingLeft: (level - 1) * levelIndentPx }}
        onPress={rowPress}
      >
        {selectable ? <View className={styles.chip()} /> : null}
        {caretToggles ? (
          <TreeItemCaretPressable
            className={styles.caretSlot()}
            onPress={toggle}
          >
            {caret}
          </TreeItemCaretPressable>
        ) : (
          <View className={styles.caretSlot()}>{caret}</View>
        )}
        {icon ? (
          <InteractiveIcon
            icon={icon}
            activeIcon={activeIcon}
            activeAccent={activeAccent}
            active={selected}
            disabled={isDisabled}
            size={20}
            className={styles.foreground()}
          />
        ) : null}
        <Text
          numberOfLines={1}
          className={styles.label({ class: styles.foreground() })}
        >
          {label}
        </Text>
      </PressableBox>
      {isParent ? (
        <TreeItemGroup
          id={groupId}
          expanded={expanded}
          clipClassName={styles.clip()}
        >
          {children}
        </TreeItemGroup>
      ) : null}
    </View>
  );
}
