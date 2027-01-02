import { SplitButton, SplitButtonOption } from "alouette";
import type { ReactNode } from "react";

export function SplitButtonExample(): ReactNode {
  return (
    <SplitButton menuLabel="Merge method" defaultValue="squash">
      <SplitButtonOption
        value="squash"
        label="Squash and merge"
        description="Combine the commits into one."
      />
      <SplitButtonOption
        value="rebase"
        label="Rebase and merge"
        description="Add each commit to the base branch."
      />
    </SplitButton>
  );
}
