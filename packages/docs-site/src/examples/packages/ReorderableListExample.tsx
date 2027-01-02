import { Box, Text } from "alouette";
import { ReorderableList } from "alouette-dnd/reorderable-list";
import { type ReactNode, useState } from "react";

interface Task {
  id: string;
  title: string;
}

export function ReorderableListExample(): ReactNode {
  const [tasks, setTasks] = useState<readonly Task[]>([
    { id: "1", title: "Write the report" },
    { id: "2", title: "Review the budget" },
    { id: "3", title: "Book the room" },
  ]);

  return (
    <Box className="surface surface-sm">
      <ReorderableList
        aria-label="Tasks"
        items={tasks}
        getKey={(task) => task.id}
        getLabel={(task) => task.title}
        render={({ item }) => <Text>{item.title}</Text>}
        onReorder={setTasks}
      />
    </Box>
  );
}
