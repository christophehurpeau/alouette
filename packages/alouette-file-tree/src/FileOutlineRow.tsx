import {
  Icon,
  PressableBox,
  type PressableBoxProps,
  type SVGIconElement,
  Text,
  View,
  tv,
  useDensity,
} from "alouette";
import { CaretRightRegularIcon } from "alouette-icons/phosphor-icons/CaretRight";
import type { ReactNode } from "react";
import { Platform } from "react-native";
import { FileRowContent } from "./FileRowContent";
import type {
  FileTreeDecoration,
  FileTreeProps,
  FileTreeStatus,
} from "./fileTree.shared";
import { type FileStatusLabels, getFileRowLabel } from "./getFileRowLabel";

const fileOutlineRowVariants = tv({
  slots: {
    // On web, the rows are as far apart as those of the tree.
    frame: "web:pb-[2px]",
    // Apart from the pressable, so that the guides cross it.
    ground:
      "absolute inset-x-0 top-0 bottom-0 rounded-xs bg-interactive-soft-active web:bottom-[2px]",
    pressable:
      "min-h-control-md flex-row items-center gap-xs rounded-xs pr-xs web:min-h-0",
    guide: "pointer-events-none absolute inset-y-0 w-px bg-border-muted",
  },
  variants: {
    density: {
      comfortable: { pressable: "web:h-[26px]" },
      compact: { pressable: "web:h-[22px]" },
    },
    // Each level starts where the text of the one above does.
    level: {
      1: { pressable: "pl-xs" },
      2: { pressable: "pl-[32px]" },
      3: { pressable: "pl-[56px]" },
    },
    disabled: { true: { pressable: "opacity-60" } },
  },
});

interface TreeItemState {
  level: 1 | 2 | 3;
  selected?: boolean;
  expanded?: boolean;
}

/** Native has no tree to announce: a row is a button there. */
const getTreeItemProps = ({
  level,
  selected,
  expanded,
}: TreeItemState): Partial<PressableBoxProps> => ({
  "aria-expanded": expanded,
  "aria-selected": selected,
  // `aria-level` is untyped by react-native, rendered by react-native-web.
  ...(Platform.OS === "web"
    ? { role: "treeitem", "aria-level": level }
    : undefined),
});

interface FileOutlineGroupRowProps {
  title: string;
  icon: SVGIconElement | undefined;
  description: string | undefined;
  expanded: boolean;
  className: string | undefined;
  onPress: () => void;
}

export function FileOutlineGroupRow({
  title,
  icon,
  description,
  expanded,
  className,
  onPress,
}: FileOutlineGroupRowProps): ReactNode {
  const styles = fileOutlineRowVariants({ density: useDensity(), level: 1 });
  return (
    <View className={styles.frame({ className })}>
      <PressableBox
        variant="soft"
        accent="neutral"
        {...getTreeItemProps({ level: 1, expanded })}
        aria-label={[title, description].filter(Boolean).join(", ")}
        className={styles.pressable()}
        onPress={onPress}
      >
        <View
          className={
            expanded
              ? "rotate-90 transition-transform duration-fast ease-standard"
              : "rotate-0 transition-transform duration-fast ease-standard"
          }
        >
          <Icon
            icon={<CaretRightRegularIcon />}
            size={16}
            className="text-muted"
          />
        </View>
        {icon ? <Icon icon={icon} size={16} className="text-muted" /> : null}
        <Text
          numberOfLines={1}
          className="min-w-0 flex-1 font-body-bold text-sm"
        >
          {title}
        </Text>
        {description === undefined ? null : (
          <Text className="shrink-0 text-xs text-muted">{description}</Text>
        )}
      </PressableBox>
    </View>
  );
}

interface FileOutlineRowProps {
  path: string;
  name: string;
  folder: string;
  level: 2 | 3;
  disabled: boolean;
  emphasized: boolean;
  selected: boolean;
  status: FileTreeStatus | undefined;
  decoration: FileTreeDecoration | undefined;
  statusColors: FileTreeProps["statusColors"];
  labels: FileStatusLabels;
  onPress: () => void;
}

export function FileOutlineRow({
  path,
  name,
  folder,
  level,
  disabled,
  emphasized,
  selected,
  status,
  decoration,
  statusColors,
  labels,
  onPress,
}: FileOutlineRowProps): ReactNode {
  const styles = fileOutlineRowVariants({
    density: useDensity(),
    level,
    disabled,
  });
  return (
    <View className={styles.frame()}>
      {selected ? <View className={styles.ground()} /> : null}
      {/* Under the caret of the group, and the icon of the file above. */}
      <View className={styles.guide({ className: "left-[15px]" })} />
      {level === 3 ? (
        <View className={styles.guide({ className: "left-[39px]" })} />
      ) : null}
      <PressableBox
        variant="soft"
        accent="neutral"
        {...getTreeItemProps({ level, selected })}
        aria-label={getFileRowLabel({ path, status, decoration, labels })}
        disabled={disabled}
        className={styles.pressable()}
        onPress={onPress}
      >
        <FileRowContent
          path={path}
          name={name}
          folder={folder}
          emphasized={emphasized}
          status={status}
          decoration={decoration}
          statusColors={statusColors}
        />
      </PressableBox>
    </View>
  );
}
