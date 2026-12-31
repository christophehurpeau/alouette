import type { IconComponent } from "alouette-icons/createIcon";
import { ArrowDownRegularIcon } from "alouette-icons/phosphor-icons/ArrowDown";
import { ArrowElbowDownLeftRegularIcon } from "alouette-icons/phosphor-icons/ArrowElbowDownLeft";
import { ArrowFatUpRegularIcon } from "alouette-icons/phosphor-icons/ArrowFatUp";
import { ArrowLeftRegularIcon } from "alouette-icons/phosphor-icons/ArrowLeft";
import { ArrowRightRegularIcon } from "alouette-icons/phosphor-icons/ArrowRight";
import { ArrowUpRegularIcon } from "alouette-icons/phosphor-icons/ArrowUp";
import { CaretUpRegularIcon } from "alouette-icons/phosphor-icons/CaretUp";
import { CommandRegularIcon } from "alouette-icons/phosphor-icons/Command";
import { OptionRegularIcon } from "alouette-icons/phosphor-icons/Option";
import type { KbdSymbol } from "./resolveKbdKey";

/**
 * The symbols drawn as icons: as characters they come from whatever fallback
 * font has them, each with its own width and height on the line.
 */
export const kbdSymbolIcons: Record<KbdSymbol, IconComponent> = {
  "⌘": CommandRegularIcon,
  // Phosphor's own Control glyph hangs at the top of its box.
  "⌃": CaretUpRegularIcon,
  "⌥": OptionRegularIcon,
  "⇧": ArrowFatUpRegularIcon,
  "↵": ArrowElbowDownLeftRegularIcon,
  "↑": ArrowUpRegularIcon,
  "↓": ArrowDownRegularIcon,
  "←": ArrowLeftRegularIcon,
  "→": ArrowRightRegularIcon,
};

/** Thickens the regular weight to the stroke of the text beside it. */
export const kbdSymbolStroke = {
  stroke: "currentColor",
  strokeWidth: 4,
} as const;
