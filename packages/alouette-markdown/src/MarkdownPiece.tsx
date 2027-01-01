import { Paragraph, View } from "alouette";
import type { ReactNode } from "react";
import { memo, use, useMemo } from "react";
import { MarkdownBlocks } from "./MarkdownBlocks";
import { MarkdownContext } from "./MarkdownContext";
import { TaskToggleContext } from "./TaskToggleContext";
import { findTasks, toggleTask } from "./document/findTasks";
import { parseBlocks } from "./document/parseBlocks";
import { settleMarkdown } from "./document/settleMarkdown";
import { markdownVariants } from "./markdownVariants";

export interface MarkdownPieceProps {
  source: string;
  /** Those of the link definitions of the whole text it uses. */
  definitions: string;
  joinLines: boolean;
  /** More is coming at its end. */
  streaming?: boolean;
  startsText?: boolean;
  /** Absent, its tasks are only read. */
  onSourceChange?: (nextSource: string) => void;
}

function MarkdownPieceBase({
  source,
  definitions,
  joinLines,
  streaming = false,
  startsText,
  onSourceChange,
}: MarkdownPieceProps): ReactNode {
  const { size } = use(MarkdownContext);
  const styles = markdownVariants({ size });
  const nodes = useMemo(
    () =>
      parseBlocks(streaming ? settleMarkdown(source) : source, {
        definitions,
        joinLines,
        streaming,
      }),
    [source, definitions, joinLines, streaming],
  );
  const isEditable = onSourceChange !== undefined;
  const tasks = useMemo(
    () => (isEditable ? findTasks(source, definitions) : null),
    [isEditable, source, definitions],
  );
  if (nodes === null) {
    return <Paragraph className={styles.prose()}>{source}</Paragraph>;
  }
  if (nodes.length === 0) return null;

  const toggleTaskAt = (index: number): void => {
    const task = tasks?.[index];
    if (task !== undefined) onSourceChange?.(toggleTask(source, task));
  };

  return (
    <TaskToggleContext value={tasks === null ? null : toggleTaskAt}>
      <View className={styles.blocks()}>
        <MarkdownBlocks nodes={nodes} startsText={startsText} />
      </View>
    </TaskToggleContext>
  );
}

/** Memoized on its source: what is already written is parsed once. */
export const MarkdownPiece = memo(MarkdownPieceBase);
