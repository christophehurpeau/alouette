import type {
  SelectItem,
  SelectOption,
  SelectOptionGroup,
} from "./Select.shared";

/** A run of options, titled when it comes from a `SelectOptionGroup`. */
export interface ListboxSection {
  /** Position in the unfiltered list, which keys the section. */
  index: number;
  group: SelectOptionGroup | undefined;
  options: SelectOption[];
}

export function isSelectOptionGroup(
  item: SelectItem,
): item is SelectOptionGroup {
  return "options" in item;
}

export function toListboxSections(items: SelectItem[]): ListboxSection[] {
  const sections: ListboxSection[] = [];
  for (const item of items) {
    const last = sections.at(-1);
    if (isSelectOptionGroup(item)) {
      sections.push({
        index: sections.length,
        group: item,
        options: item.options,
      });
    } else if (last !== undefined && last.group === undefined) {
      last.options.push(item);
    } else {
      sections.push({
        index: sections.length,
        group: undefined,
        options: [item],
      });
    }
  }
  return sections;
}

/** The options of `sections` in order: the items of downshift's cursor. */
export function listboxSectionsOptions(
  sections: ListboxSection[],
): SelectOption[] {
  return sections.flatMap((section) => section.options);
}

/** Keeps a group's header while one of its options is kept. */
export function filterListboxSections(
  sections: ListboxSection[],
  keep: (option: SelectOption) => boolean,
): ListboxSection[] {
  return sections
    .map((section) => ({ ...section, options: section.options.filter(keep) }))
    .filter((section) => section.options.length > 0);
}
