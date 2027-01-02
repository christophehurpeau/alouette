import { Button, QuestionAlertDialog } from "alouette";
import { type ReactNode, useState } from "react";

function deleteProject(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 1000);
  });
}

export function AlertDialogExample(): ReactNode {
  const [confirming, setConfirming] = useState(false);

  return (
    <>
      <Button
        accent="danger"
        text="Delete project"
        onPress={() => {
          setConfirming(true);
        }}
      />
      <QuestionAlertDialog
        visible={confirming}
        title="Delete the project?"
        confirmText="Delete"
        expectedDurationMs={1000}
        onConfirm={async () => {
          await deleteProject();
          setConfirming(false);
        }}
        onCancel={() => {
          setConfirming(false);
        }}
      >
        The project and its files are removed. This cannot be undone.
      </QuestionAlertDialog>
    </>
  );
}
