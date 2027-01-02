import { RadioButton, RadioButtonGroup } from "alouette";
import { ListRegularIcon } from "alouette-icons/phosphor-icons/List";
import { SquaresFourRegularIcon } from "alouette-icons/phosphor-icons/SquaresFour";
import type { ReactNode } from "react";

export function RadioButtonIconsExample(): ReactNode {
  return (
    <RadioButtonGroup variant="icon" aria-label="View" defaultValue="list">
      <RadioButton value="list" label="List" icon={<ListRegularIcon />} />
      <RadioButton
        value="grid"
        label="Grid"
        icon={<SquaresFourRegularIcon />}
      />
    </RadioButtonGroup>
  );
}
