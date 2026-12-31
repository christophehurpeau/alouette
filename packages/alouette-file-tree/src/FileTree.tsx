import { InputSearch, Text, View } from "alouette";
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
  const labels = useMemo(
    () => ({ ...defaultFileTreeLabels, ...labelsProp }),
    [labelsProp],
  );
  const uniquePaths = useMemo(() => [...new Set(paths)], [paths]);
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
        <InputSearch
          ref={inputRef}
          aria-label={labels.search}
          placeholder={
            shortcut ? `${labels.search} (${shortcut})` : labels.search
          }
          clearLabel={labels.clearSearch}
          value={query}
          onValueChange={setQuery}
          onSubmit={() => {
            if (matchingPaths.length === 0 || query.trim() === "") return;
            const match = filesRef.current?.getBestMatch();
            if (match !== undefined && match !== selectedPath) onSelect(match);
          }}
          onKeyPress={(event) => {
            if (event.nativeEvent.key !== "ArrowDown" || hasNoResult) return;
            event.preventDefault();
            filesRef.current?.focusResults();
          }}
        />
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
          selectedPath={selectedPath}
          initialExpansion={initialExpansion}
          statusColors={statusColors}
          labels={labels}
          onSelect={onSelect}
          onQueryClear={() => {
            setQuery("");
          }}
        />
      </View>
    </View>
  );
}
