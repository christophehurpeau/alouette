import {
  Toolbar,
  ToolbarGroup,
  ToolbarSeparator,
  TooltipIconButton,
} from "alouette";
import { LinkSimpleRegularIcon } from "alouette-icons/phosphor-icons/LinkSimple";
import { TextBRegularIcon } from "alouette-icons/phosphor-icons/TextB";
import { TextItalicRegularIcon } from "alouette-icons/phosphor-icons/TextItalic";
import type { ReactNode } from "react";

export function ToolbarExample(): ReactNode {
  return (
    <Toolbar aria-label="Formatting">
      <ToolbarGroup>
        <TooltipIconButton
          variant="soft"
          icon={<TextBRegularIcon />}
          aria-label="Bold"
        />
        <TooltipIconButton
          variant="soft"
          icon={<TextItalicRegularIcon />}
          aria-label="Italic"
        />
      </ToolbarGroup>
      <ToolbarSeparator />
      <TooltipIconButton
        variant="soft"
        icon={<LinkSimpleRegularIcon />}
        aria-label="Link"
      />
    </Toolbar>
  );
}
