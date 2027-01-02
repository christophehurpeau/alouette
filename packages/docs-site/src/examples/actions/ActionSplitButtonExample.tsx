import { ActionSplitButton, SplitButtonOption } from "alouette";
import type { ReactNode } from "react";

function exportProject(format: string): Promise<void> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (format === "csv") resolve();
      else reject(new Error("The PDF export timed out."));
    }, 1000);
  });
}

export function ActionSplitButtonExample(): ReactNode {
  return (
    <ActionSplitButton
      expectedDurationMs={1000}
      menuLabel="Export format"
      defaultValue="csv"
      errorMessageVariant="flat"
      errorToMessage={(error) =>
        error instanceof Error ? error.message : "The export failed."
      }
      onPress={exportProject}
    >
      <SplitButtonOption value="csv" label="Export as CSV" />
      <SplitButtonOption value="pdf" label="Export as PDF" />
    </ActionSplitButton>
  );
}
