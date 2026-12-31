import type { ReactNode } from "react";

export interface CommandPaletteSectionProps {
  title: string;
  /** `CommandPaletteItem`s. */
  children?: ReactNode;
}

/**
 * Titled group of `CommandPaletteItem`s, hidden while none of them matches.
 * Read by the `CommandPalette`, as its items are.
 */
export function CommandPaletteSection(
  _props: CommandPaletteSectionProps,
): ReactNode {
  throw new Error("CommandPaletteSection must be a child of CommandPalette.");
}
