import type {
  SelectItem,
  SelectOption,
  SelectOptionGroup,
} from "./Select.shared";

/** A run of options, titled when it comes from a `SelectOptionGroup`. */
export interface ListboxSection<TOption extends SelectOption = SelectOption> {
  /** Position in the unfiltered list, which keys the section. */
  index: number;
  group: SelectOptionGroup<TOption> | undefined;
  options: TOption[];
}

export function isSelectOptionGroup<TOption extends SelectOption>(
  item: SelectItem<TOption>,
): item is SelectOptionGroup<TOption> {
  return "options" in item;
}

export function toListboxSections<TOption extends SelectOption>(
  items: SelectItem<TOption>[],
): ListboxSection<TOption>[] {
  const sections: ListboxSection<TOption>[] = [];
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
export function listboxSectionsOptions<TOption extends SelectOption>(
  sections: ListboxSection<TOption>[],
): TOption[] {
  return sections.flatMap((section) => section.options);
}

/** Keeps a group's header while one of its options is kept. */
export function filterListboxSections<TOption extends SelectOption>(
  sections: ListboxSection<TOption>[],
  keep: (option: TOption) => boolean,
): ListboxSection<TOption>[] {
  return sections
    .map((section) => ({ ...section, options: section.options.filter(keep) }))
    .filter((section) => section.options.length > 0);
}
