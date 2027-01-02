import { TextArea } from "alouette";
import { type ReactNode, useState } from "react";

export function TextAreaExample(): ReactNode {
  const [notes, setNotes] = useState("");
  return (
    <TextArea
      aria-label="Notes"
      placeholder="Notes"
      className="w-full max-w-[420px]"
      value={notes}
      onChangeText={setNotes}
    />
  );
}
