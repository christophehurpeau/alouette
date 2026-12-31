import { PressableBox, View } from "alouette";
import type { ReactNode } from "react";
import { Platform, type ViewProps } from "react-native";
import { FileRowContent } from "./FileRowContent";
import type {
  FileTreeDecoration,
  FileTreeLabels,
  FileTreeProps,
  FileTreeStatus,
} from "./fileTree.shared";
import { splitPath } from "./fileTreePaths";
import { getFileRowLabel } from "./getFileRowLabel";

interface FileListRowProps {
  path: string;
  status: FileTreeStatus | undefined;
  decoration: FileTreeDecoration | undefined;
  disabled: boolean;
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
  disabled,
  selected,
  statusColors,
  labels,
  onLayout,
  onPress,
}: FileListRowProps): ReactNode {
  const { name, folder } = splitPath(path);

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
        aria-label={getFileRowLabel({ path, status, decoration, labels })}
        disabled={disabled}
        className="min-h-control-md flex-row items-center gap-xs rounded-xs px-xs"
        onPress={onPress}
      >
        <FileRowContent
          path={path}
          name={name}
          folder={folder}
          status={status}
          decoration={decoration}
          statusColors={statusColors}
        />
      </PressableBox>
    </View>
  );
}
