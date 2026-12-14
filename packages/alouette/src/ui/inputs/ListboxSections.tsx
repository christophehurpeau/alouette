import { Fragment, type ReactNode, useId } from "react";
import { tv } from "../../core/tv";
import { AccentScope } from "../containers/AccentScope";
import { Icon } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import type { SelectOption, SelectOptionGroup } from "./Select.shared";
import type { ListboxSection } from "./selectItems";

// Muted like a `SidebarNavSection` title, unless the group carries an accent.
const groupHeaderVariants = tv({
  slots: {
    header: "flex-row items-center gap-xs px-m pt-xs",
    icon: "",
    label: "shrink select-none font-body-bold text-sm",
  },
  variants: {
    accented: {
      true: { icon: "text-accent", label: "text-accent" },
      false: { icon: "text-muted", label: "text-muted" },
    },
  },
});

interface ListboxGroupProps {
  group: SelectOptionGroup;
  children: ReactNode;
}

function ListboxGroup({ group, children }: ListboxGroupProps): ReactNode {
  const headerId = useId();
  const styles = groupHeaderVariants({ accented: group.accent !== undefined });
  return (
    <View role="group" aria-labelledby={headerId} className="gap-1">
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

export interface ListboxSectionsProps {
  sections: ListboxSection[];
  /** `index` is the option's position across all sections. */
  renderOption: (option: SelectOption, index: number) => ReactNode;
}

/**
 * The rows of a listbox: untitled sections inline, groups as a `role="group"`
 * named by their header. Shared by `Select`, `FilterableSelect` and
 * `InputTextAutocomplete`.
 */
export function ListboxSections({
  sections,
  renderOption,
}: ListboxSectionsProps): ReactNode {
  let start = 0;
  return sections.map((section) => {
    const offset = start;
    start += section.options.length;
    const rows = section.options.map((option, index) =>
      renderOption(option, offset + index),
    );
    if (section.group === undefined) {
      return <Fragment key={section.index}>{rows}</Fragment>;
    }
    return (
      <ListboxGroup key={section.index} group={section.group}>
        {rows}
      </ListboxGroup>
    );
  });
}
