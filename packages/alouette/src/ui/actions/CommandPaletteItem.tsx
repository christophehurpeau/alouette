import type { ReactNode } from "react";
import type { SVGIconElement } from "../primitives/Icon";

export interface CommandPaletteItemProps {
  /** What the row shows, and what typing matches. */
  label: string;
  icon?: SVGIconElement;
  /** Other words the item is found by: synonyms, a former name. */
  keywords?: readonly string[];
  /** Plain muted text at the end of the row, for the item's own shortcut. */
  hint?: string;
  /** Runs the command, or navigates. The palette closes after it. */
  onSelect: () => void;
  /**
   * Destination. Renders a real `<a href>` on web, so it can be opened in
   * another tab (native ignores it); a plain press and Enter run `onSelect`,
   * routing being the app's job.
   */
  href?: string;
  disabled?: boolean;
}

/**
 * One command or destination of a `CommandPalette`, which reads its props and
 * renders the row itself.
 */
export function CommandPaletteItem(_props: CommandPaletteItemProps): ReactNode {
  throw new Error(
    "CommandPaletteItem must be a child of CommandPalette or CommandPaletteSection.",
  );
}
