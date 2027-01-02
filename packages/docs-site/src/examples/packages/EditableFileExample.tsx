import { EditableFile } from "alouette-editor";
import { type ReactNode, useState } from "react";

export function EditableFileExample(): ReactNode {
  // What the server would hold.
  const [stored, setStored] = useState('{\n  "retries": 3\n}\n');

  return (
    <EditableFile
      aria-label="config.json"
      path="config.json"
      language="json"
      source={stored}
      errorToMessage={() => "The file could not be saved."}
      expectedSaveDurationMs={100}
      onSave={(content, expected) => {
        if (expected !== stored) {
          return Promise.resolve({ status: "conflict", source: stored });
        }
        setStored(content);
        return Promise.resolve({
          status: "saved",
          source: content,
          warnings: [],
        });
      }}
    />
  );
}
