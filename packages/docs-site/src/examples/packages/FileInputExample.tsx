import { FileInput, type PickedFile } from "alouette-files/file-input";
import { type ReactNode, useState } from "react";

export function FileInputExample(): ReactNode {
  const [files, setFiles] = useState<readonly PickedFile[]>([
    { id: "budget", name: "budget.pdf", size: 184_320 },
  ]);

  return (
    <FileInput
      aria-label="Attachments"
      accept={["application/pdf", ".md"]}
      maxFiles={5}
      maxSizeBytes={10 * 1024 * 1024}
      value={files}
      onValueChange={setFiles}
    />
  );
}
