import {
  Children,
  Fragment,
  type ReactElement,
  type ReactNode,
  isValidElement,
} from "react";
import type { SelectItem, SelectOption } from "../inputs/Select.shared";
import {
  type ListboxSection,
  filterListboxSections,
  toListboxSections,
} from "../inputs/selectItems";
import {
  CommandPaletteItem,
  type CommandPaletteItemProps,
} from "./CommandPaletteItem";
import {
  CommandPaletteSection,
  type CommandPaletteSectionProps,
} from "./CommandPaletteSection";

/** An item as an option of the listbox, `value` being its path of keys. */
export interface CommandPaletteOption
  extends SelectOption, Omit<CommandPaletteItemProps, "disabled" | "label"> {}

interface KeyedElement {
  key: string;
  element: ReactElement;
}

function flattenElements(children: ReactNode, path: string): KeyedElement[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) {
      throw new TypeError(
        "CommandPalette takes CommandPaletteSection and CommandPaletteItem children only, not text.",
      );
    }
    const key = `${path}${child.key ?? ""}`;
    return child.type === Fragment
      ? flattenElements(child.props.children, key)
      : [{ key, element: child }];
  });
}

function toOption({ key, element }: KeyedElement): CommandPaletteOption {
  if (element.type !== CommandPaletteItem) {
    throw new TypeError(
      "CommandPalette reads its children without rendering them: they must be CommandPaletteSection and CommandPaletteItem elements, not a component returning some, nor a section inside a section.",
    );
  }
  return { ...(element.props as CommandPaletteItemProps), value: key };
}

/**
 * The sections of the listbox, read from the children without rendering them:
 * the combobox needs the whole list, in order, to filter it and to move its
 * cursor.
 */
export function toCommandPaletteSections(
  children: ReactNode,
): ListboxSection<CommandPaletteOption>[] {
  return toListboxSections(
    flattenElements(children, "").map(
      (child): SelectItem<CommandPaletteOption> => {
        if (child.element.type !== CommandPaletteSection) {
          return toOption(child);
        }
        const { title, children: items } = child.element
          .props as CommandPaletteSectionProps;
        return {
          label: title,
          options: flattenElements(items, child.key).map(toOption),
        };
      },
    ),
  );
}

/**
 * Keeps the items whose label or one of whose keywords `filterOption` matches,
 * and the sections left with one, an empty query included.
 */
export function filterCommandPaletteSections(
  sections: ListboxSection<CommandPaletteOption>[],
  query: string,
  filterOption: (option: SelectOption, query: string) => boolean,
): ListboxSection<CommandPaletteOption>[] {
  return filterListboxSections(sections, ({ label, keywords = [], value }) =>
    [label, ...keywords].some((text) =>
      filterOption({ label: text, value }, query),
    ),
  );
}
