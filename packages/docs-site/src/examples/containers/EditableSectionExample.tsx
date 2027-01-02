import {
  Button,
  DecisionBar,
  EditableSection,
  Modal,
  Paragraph,
  TextArea,
} from "alouette";
import { type ReactNode, useState } from "react";

export function EditableSectionExample(): ReactNode {
  const [description, setDescription] = useState(
    "Documentation of the public API, for the partners.",
  );
  const [draft, setDraft] = useState(description);
  const [editing, setEditing] = useState(false);

  return (
    <EditableSection
      className="surface"
      title="Description"
      editAriaLabel="Edit the description"
      onEdit={() => {
        setDraft(description);
        setEditing(true);
      }}
    >
      <Paragraph>{description}</Paragraph>
      <Modal
        visible={editing}
        title="Description"
        footer={
          <DecisionBar
            primary={
              <Button
                text="Save"
                onPress={() => {
                  setDescription(draft);
                  setEditing(false);
                }}
              />
            }
            onDismiss={() => {
              setEditing(false);
            }}
          />
        }
        onClose={() => {
          setEditing(false);
        }}
      >
        <TextArea
          aria-label="Description"
          value={draft}
          onChangeText={setDraft}
        />
      </Modal>
    </EditableSection>
  );
}
