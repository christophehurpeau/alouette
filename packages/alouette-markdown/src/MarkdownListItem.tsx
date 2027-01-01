import { Text, View } from "alouette";
import type { ReactNode } from "react";
import { use } from "react";
import { MarkdownContext } from "./MarkdownContext";
import { TaskCheckbox } from "./TaskCheckbox";
import { TaskToggleContext } from "./TaskToggleContext";
import { getBlocksText } from "./document/getMarkdownText";
import type { MarkdownListItemNode, MarkdownListNode } from "./document/nodes";
import { markdownVariants } from "./markdownVariants";

const digitWidth = { sm: 9, md: 10 };

export interface MarkdownListItemProps {
  list: MarkdownListNode;
  node: MarkdownListItemNode;
  index: number;
  children: ReactNode;
}

export function MarkdownListItem({
  list: { start, loose, items },
  node: { task, children: blocks },
  index,
  children,
}: MarkdownListItemProps): ReactNode {
  const { size } = use(MarkdownContext);
  const toggleTask = use(TaskToggleContext);
  const styles = markdownVariants({ size, loose });
  // the numbers of a long list are aligned on their last digit
  const digits = start === null ? 0 : String(start + items.length - 1).length;

  return (
    <View role="listitem" className="flex-row gap-xs">
      <View
        className={styles.marker()}
        style={
          digits > 1 ? { minWidth: (digits + 1) * digitWidth[size] } : undefined
        }
      >
        {task === null ? (
          <Text className={styles.markerText()}>
            {start === null ? "•" : `${String(start + index)}.`}
          </Text>
        ) : (
          <TaskCheckbox
            checked={task.checked}
            label={getBlocksText(blocks).split("\n")[0] ?? ""}
            onToggle={
              toggleTask === null
                ? undefined
                : () => {
                    toggleTask(task.index);
                  }
            }
          />
        )}
      </View>
      <View className={styles.itemBlocks()}>{children}</View>
    </View>
  );
}
