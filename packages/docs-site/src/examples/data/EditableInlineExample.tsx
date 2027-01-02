import { EditableInline, InputText, Text } from "alouette";
import { type ReactNode, useState } from "react";

export function EditableInlineExample(): ReactNode {
  const [name, setName] = useState("Website");
  const [draft, setDraft] = useState<string | null>(null);

  if (draft !== null) {
    return (
      <InputText
        autoFocus
        aria-label="Project name"
        value={draft}
        onChangeText={setDraft}
        onSubmitEditing={() => {
          setName(draft);
          setDraft(null);
        }}
      />
    );
  }

  return (
    <EditableInline
      editAriaLabel={`Edit project name, ${name}`}
      onEdit={() => {
        setDraft(name);
      }}
    >
      <Text>{name}</Text>
    </EditableInline>
  );
}
