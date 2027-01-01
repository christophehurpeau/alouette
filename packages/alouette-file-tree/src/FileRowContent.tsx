import { Text } from "alouette";
import type { ReactNode } from "react";
import { DecorationTooltip } from "./DecorationTooltip";
import { FileTypeIcon } from "./FileTypeIcon";
import { StatusText } from "./StatusText";
import type {
  FileTreeDecoration,
  FileTreeProps,
  FileTreeStatus,
} from "./fileTree.shared";

const statusLetters: Record<FileTreeStatus, string | undefined> = {
  added: "A",
  deleted: "D",
  ignored: undefined,
  modified: "M",
  renamed: "R",
  untracked: "U",
};

interface FileRowContentProps {
  path: string;
  name: string;
  /** Written after the name, and cut first. */
  folder: string;
  emphasized?: boolean;
  status: FileTreeStatus | undefined;
  decoration: FileTreeDecoration | undefined;
  statusColors: FileTreeProps["statusColors"];
}

/** What a row of a list says of its file, on one line. */
export function FileRowContent({
  path,
  name,
  folder,
  emphasized = false,
  status,
  decoration,
  statusColors,
}: FileRowContentProps): ReactNode {
  const letter = status && statusLetters[status];

  return (
    <>
      <FileTypeIcon path={path} />
      <Text numberOfLines={1} className="min-w-0 flex-1 text-sm">
        <StatusText
          status={status}
          statusColors={statusColors}
          className={
            emphasized ? "font-body-bold text-sm" : "font-body text-sm"
          }
        >
          {name}
        </StatusText>
        {folder === "" ? null : (
          <Text className="font-body text-xs text-muted">{`  ${folder}`}</Text>
        )}
      </Text>
      {decoration ? (
        <DecorationTooltip label={decoration.label}>
          <Text className="shrink-0 text-xs text-muted">
            {decoration.parts.map((part, index) => (
              <StatusText
                // oxlint-disable-next-line react/no-array-index-key -- the parts have no identity of their own
                key={index}
                status={part.status ?? "ignored"}
                statusColors={part.status ? statusColors : undefined}
                className="font-body text-xs"
              >
                {part.text}
              </StatusText>
            ))}
          </Text>
        </DecorationTooltip>
      ) : null}
      {letter ? (
        <StatusText
          status={status}
          statusColors={statusColors}
          className="w-[12px] shrink-0 text-center font-body-bold text-xs"
        >
          {letter}
        </StatusText>
      ) : null}
    </>
  );
}
