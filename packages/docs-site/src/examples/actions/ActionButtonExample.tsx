import { ActionButton } from "alouette";
import type { ReactNode } from "react";

function saveProject(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 1000);
  });
}

export function ActionButtonExample(): ReactNode {
  return (
    <ActionButton
      expectedDurationMs={1000}
      text="Save"
      errorMessageVariant="flat"
      errorToMessage={() => "The project could not be saved."}
      onPress={saveProject}
    />
  );
}
