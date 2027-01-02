import { RadioButton, RadioButtonGroup } from "alouette";
import type { ReactNode } from "react";

export function RadioButtonExample(): ReactNode {
  return (
    <RadioButtonGroup aria-label="Period" defaultValue="week">
      <RadioButton value="day" label="Day" />
      <RadioButton value="week" label="Week" />
      <RadioButton value="month" label="Month" />
    </RadioButtonGroup>
  );
}
