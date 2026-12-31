import { Fragment, type ReactNode, useId } from "react";
import { tv } from "../../core/tv";
import { AccentScope } from "../containers/AccentScope";
import { Icon } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import type { SelectOption, SelectOptionGroup } from "./Select.shared";
import type { ListboxSection } from "./selectItems";

// A header sits further from the rows above it than from its own
// options. The first section has nothing above it to stand apart from. Muted
// like a `SidebarNavSection` title, unless the group carries an accent.
const listboxGroupVariants = tv({
  slots: {
    section: "gap-xxs",
    header: "flex-row items-center gap-xs px-m pt-xs",
    icon: "",
    label: "shrink select-none font-body-bold text-sm",
  },
  variants: {
    first: {
      true: {},
      false: { section: "pt-xxs" },
    },
    accented: {
      true: { icon: "text-accent", label: "text-accent" },
      false: { icon: "text-muted", label: "text-muted" },
    },
  },
  defaultVariants: { accented: false },
});

interface ListboxGroupProps {
  group: Pick<SelectOptionGroup, "accent" | "icon" | "label">;
  first: boolean;
  children: ReactNode;
}

function ListboxGroup({
  group,
  first,
  children,
}: ListboxGroupProps): ReactNode {
  const headerId = useId();
  const styles = listboxGroupVariants({
    first,
    accented: group.accent !== undefined,
  });
  return (
    <View role="group" aria-labelledby={headerId} className={styles.section()}>
      <AccentScope accent={group.accent}>
        <View className={styles.header()}>
          {group.icon ? (
            <Icon icon={group.icon} size={16} className={styles.icon()} />
          ) : null}
          <Text nativeID={headerId} className={styles.label()}>
            {group.label}
          </Text>
        </View>
      </AccentScope>
      {children}
    </View>
  );
}

export interface ListboxSectionsProps<TOption extends SelectOption> {
  sections: ListboxSection<TOption>[];
  /** `index` is the option's position across all sections. */
  renderOption: (option: TOption, index: number) => ReactNode;
}

/**
 * The rows of a listbox: untitled sections inline, groups as a `role="group"`
 * named by their header. Shared by `Select`, `FilterableSelect`,
 * `InputTextAutocomplete` and `SearchList`.
 */
export function ListboxSections<TOption extends SelectOption>({
  sections,
  renderOption,
}: ListboxSectionsProps<TOption>): ReactNode {
  let start = 0;
  return sections.map((section, position) => {
    const offset = start;
    start += section.options.length;
    const first = position === 0;
    const rows = section.options.map((option, index) =>
      renderOption(option, offset + index),
    );
    if (section.group !== undefined) {
      return (
        <ListboxGroup key={section.index} group={section.group} first={first}>
          {rows}
        </ListboxGroup>
      );
    }
    if (first) return <Fragment key={section.index}>{rows}</Fragment>;
    // With no header to mark where it starts, an ungrouped run after a group
    // stands further apart, or it would read as the end of that group.
    return (
      <View key={section.index} className="gap-xxs pt-xs">
        {rows}
      </View>
    );
  });
}
