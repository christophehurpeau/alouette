import { InputSearch, Kbd, Text, View } from "alouette";
import {
  type ComponentRef,
  type ReactNode,
  useMemo,
  useRef,
  useState,
} from "react";
import type { TextInput } from "react-native";
import { FilesView } from "./FilesView";
import { defaultFileTreeLabels } from "./defaultFileTreeLabels";
import type { FileTreeProps } from "./fileTree.shared";
import type { FilesViewHandle } from "./filesView.shared";
import { searchPaths } from "./searchPaths";
import { useSearchShortcut } from "./useSearchShortcut";

/**
 * Files by folder, searchable, each with its git state; a flat list on native.
 * It fills its parent, which gives it a bounded height: only the rows in view
 * are rendered.
 */
export function FileTree({
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  paths,
  statuses,
  decorations,
  selectedPath,
  onSelect,
  onSelectedPress,
  disabledPaths,
  initialExpansion = "open",
  withSearch = true,
  withSearchShortcut = false,
  statusColors,
  labels: labelsProp,
}: FileTreeProps): ReactNode {
  const [query, setQuery] = useState("");
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const filesRef = useRef<FilesViewHandle>(null);
  const shortcut = useSearchShortcut({
    enabled: withSearch && withSearchShortcut,
    inputRef,
  });
  const hasShortcutHint = shortcut !== undefined && query === "";
  const labels = useMemo(
    () => ({ ...defaultFileTreeLabels, ...labelsProp }),
    [labelsProp],
  );
  const uniquePaths = useMemo(() => [...new Set(paths)], [paths]);
  const disabledPathSet = useMemo(
    () => new Set(disabledPaths),
    [disabledPaths],
  );
  const activeQuery = withSearch ? query : "";
  const matchingPaths = useMemo(
    () => searchPaths(uniquePaths, activeQuery),
    [uniquePaths, activeQuery],
  );
  const hasNoResult = matchingPaths.length === 0 && uniquePaths.length > 0;

  return (
    <View
      role="group"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      className="min-h-0 min-w-0 flex-1 gap-xs"
    >
      {withSearch ? (
        <View className="relative">
          <InputSearch
            ref={inputRef}
            // Untyped by react-native, rendered by react-native-web.
            {...{ "aria-keyshortcuts": shortcut }}
            className={hasShortcutHint ? "web:[&_input]:pr-[80px]" : undefined}
            aria-label={labels.search}
            placeholder={labels.search}
            clearLabel={labels.clearSearch}
            value={query}
            onValueChange={setQuery}
            onSubmit={() => {
              if (matchingPaths.length === 0 || query.trim() === "") return;
              const match = filesRef.current?.getBestMatch();
              if (match === undefined) return;
              if (match === selectedPath) onSelectedPress?.(match);
              else onSelect(match);
            }}
            onKeyPress={(event) => {
              if (event.nativeEvent.key !== "ArrowDown" || hasNoResult) return;
              event.preventDefault();
              filesRef.current?.focusResults();
            }}
          />
          {/* In the place of the clear button, which a query brings. */}
          {hasShortcutHint ? (
            <View
              aria-hidden
              className="pointer-events-none absolute inset-y-0 right-m justify-center"
            >
              <Kbd keys={["Mod", "P"]} />
            </View>
          ) : null}
        </View>
      ) : null}
      {hasNoResult ? (
        <Text role="status" className="px-m py-xs text-sm text-muted">
          {labels.noResult}
        </Text>
      ) : null}
      {/* Kept mounted without a result, with its open folders. */}
      <View className={hasNoResult ? "hidden" : "min-h-0 flex-1"}>
        <FilesView
          ref={filesRef}
          paths={uniquePaths}
          matchingPaths={matchingPaths}
          query={activeQuery}
          statuses={statuses}
          decorations={decorations}
          disabledPaths={disabledPathSet}
          selectedPath={selectedPath}
          initialExpansion={initialExpansion}
          statusColors={statusColors}
          labels={labels}
          onSelect={onSelect}
          onSelectedPress={onSelectedPress}
          onQueryClear={() => {
            setQuery("");
          }}
        />
      </View>
    </View>
  );
}
