import { PressableBox, Text, View } from "alouette";
import type { ReactNode } from "react";
import { Platform, type ViewProps } from "react-native";
import { FileTypeIcon } from "./FileTypeIcon";
import { StatusText } from "./StatusText";
import type {
  FileTreeDecoration,
  FileTreeLabels,
  FileTreeProps,
  FileTreeStatus,
} from "./fileTree.shared";
import { splitPath } from "./fileTreePaths";

const statusLetters: Record<FileTreeStatus, string | undefined> = {
  added: "A",
  deleted: "D",
  ignored: undefined,
  modified: "M",
  renamed: "R",
  untracked: "U",
};

interface FileListRowProps {
  path: string;
  status: FileTreeStatus | undefined;
  decoration: FileTreeDecoration | undefined;
  selected: boolean;
  statusColors: FileTreeProps["statusColors"];
  labels: FileTreeLabels;
  onLayout: ViewProps["onLayout"];
  onPress: () => void;
}

export function FileListRow({
  path,
  status,
  decoration,
  selected,
  statusColors,
  labels,
  onLayout,
  onPress,
}: FileListRowProps): ReactNode {
  const { name, folder } = splitPath(path);
  const letter = status && statusLetters[status];
  const accessibleName = [
    path,
    status && labels[status],
    decoration &&
      (decoration.label ?? decoration.parts.map(({ text }) => text).join("")),
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <View
      className={
        selected ? "rounded-xs bg-interactive-soft-active" : "rounded-xs"
      }
      onLayout={onLayout}
    >
      <PressableBox
        variant="soft"
        accent="neutral"
        // `aria-selected` is not allowed on a button on web.
        {...(Platform.OS === "web"
          ? { "aria-current": selected || undefined }
          : { "aria-selected": selected })}
        aria-label={accessibleName}
        className="min-h-control-md flex-row items-center gap-xs rounded-xs px-xs"
        onPress={onPress}
      >
        <FileTypeIcon path={path} />
        <Text numberOfLines={1} className="min-w-0 flex-1 text-sm">
          <StatusText
            status={status}
            statusColors={statusColors}
            className="font-body text-sm"
          >
            {name}
          </StatusText>
          {folder === "" ? null : (
            <Text className="font-body text-xs text-muted">{`  ${folder}`}</Text>
          )}
        </Text>
        {decoration ? (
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
      </PressableBox>
    </View>
  );
}
