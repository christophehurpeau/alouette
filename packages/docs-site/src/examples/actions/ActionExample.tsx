import { Action, IconButton } from "alouette";
import { ArrowClockwiseRegularIcon } from "alouette-icons/phosphor-icons/ArrowClockwise";
import type { ReactNode } from "react";

function refreshProjects(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 1000);
  });
}

export function ActionExample(): ReactNode {
  return (
    <Action
      expectedDurationMs={1000}
      errorMessageVariant="flat"
      errorToMessage={() => "The projects could not be refreshed."}
      render={(action) => (
        <IconButton
          action={action}
          icon={<ArrowClockwiseRegularIcon />}
          aria-label="Refresh the projects"
        />
      )}
      onPress={refreshProjects}
    />
  );
}
