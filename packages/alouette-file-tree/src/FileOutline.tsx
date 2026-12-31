import { View } from "alouette";
import { type ReactNode, useMemo, useState } from "react";
import { Platform } from "react-native";
import { FileOutlineGroupRow, FileOutlineRow } from "./FileOutlineRow";
import { defaultFileTreeLabels } from "./defaultFileTreeLabels";
import type {
  FileOutlineFile,
  FileOutlineGroup,
  FileOutlineProps,
} from "./fileOutline.shared";
import { getPathFrom, splitPath } from "./fileTreePaths";
import { getOwn } from "./getOwn";
import { useOutlineNavigation } from "./useOutlineNavigation";

const hasFile = ({ files }: FileOutlineGroup, path: string): boolean =>
  files.some(
    (file) =>
      file.path === path || file.nested?.some((nested) => nested.path === path),
  );

/**
 * Files in the order given, under groups that fold, where `FileTree` sorts them
 * by folder. It is as high as its rows, all of them rendered: the app scrolls it.
 */
export function FileOutline({
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  groups,
  statuses,
  decorations,
  selectedPath = null,
  onSelect,
  statusColors,
  groupRowClassName,
  labels: labelsProp,
}: FileOutlineProps): ReactNode {
  const [closedIds, setClosedIds] = useState<ReadonlySet<string>>(new Set());
  const [shownPath, setShownPath] = useState(selectedPath);
  const outlineRef = useOutlineNavigation(selectedPath);
  const labels = useMemo(
    () => ({ ...defaultFileTreeLabels, ...labelsProp }),
    [labelsProp],
  );

  // Once per file shown: its group can be closed again.
  if (selectedPath !== shownPath) {
    setShownPath(selectedPath);
    if (selectedPath !== null) {
      setClosedIds(
        new Set(
          groups
            .filter(
              (group) =>
                closedIds.has(group.id) && !hasFile(group, selectedPath),
            )
            .map(({ id }) => id),
        ),
      );
    }
  }

  const renderFile = (
    { path, disabled = false, emphasized = false }: FileOutlineFile,
    level: 2 | 3,
    shownAs: string,
  ): ReactNode => (
    <FileOutlineRow
      key={path}
      path={path}
      {...splitPath(shownAs)}
      level={level}
      disabled={disabled}
      emphasized={emphasized}
      selected={path === selectedPath}
      status={getOwn(statuses, path)}
      decoration={getOwn(decorations, path)}
      statusColors={statusColors}
      labels={labels}
      onPress={() => {
        onSelect(path);
      }}
    />
  );

  return (
    <View
      ref={outlineRef}
      role={Platform.OS === "web" ? "tree" : "group"}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      className="min-w-0 gap-xxs"
    >
      {groups.map((group) => {
        const { id, title, icon, description, folder = "", files } = group;
        const expanded = !closedIds.has(id);
        return (
          <View key={id}>
            <FileOutlineGroupRow
              title={title}
              icon={icon}
              description={description}
              expanded={expanded}
              className={groupRowClassName}
              onPress={() => {
                const nextIds = new Set(closedIds);
                if (!nextIds.delete(id)) nextIds.add(id);
                setClosedIds(nextIds);
              }}
            />
            {expanded
              ? files.map((file) => {
                  const fileFolder = splitPath(file.path).folder;
                  return [
                    renderFile(file, 2, getPathFrom(folder, file.path)),
                    ...(file.nested ?? []).map((nested) => {
                      const fromFile = getPathFrom(fileFolder, nested.path);
                      return renderFile(
                        nested,
                        3,
                        fromFile === nested.path
                          ? getPathFrom(folder, nested.path)
                          : fromFile,
                      );
                    }),
                  ];
                })
              : null}
          </View>
        );
      })}
    </View>
  );
}
