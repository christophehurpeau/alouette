import { Box, Calendar, EditableItem, Modal, Text } from "alouette";
import { CalendarRegularIcon } from "alouette-icons/phosphor-icons/Calendar";
import { type ReactNode, useState } from "react";

export function EditableItemExample(): ReactNode {
  const [dueDate, setDueDate] = useState<string | null>("2026-08-12");
  const [editing, setEditing] = useState(false);

  return (
    <Box className="surface">
      <EditableItem
        label="Due date"
        summary={<Text>{dueDate ?? "None"}</Text>}
        details="Shown to everyone in the project."
        editAriaLabel="Edit due date"
        editIcon={<CalendarRegularIcon />}
        onEdit={() => {
          setEditing(true);
        }}
      />
      <Modal
        visible={editing}
        title="Due date"
        size="sm"
        onClose={() => {
          setEditing(false);
        }}
      >
        <Calendar
          locale="en-US"
          value={dueDate}
          onValueChange={(value) => {
            setDueDate(value);
            setEditing(false);
          }}
        />
      </Modal>
    </Box>
  );
}
