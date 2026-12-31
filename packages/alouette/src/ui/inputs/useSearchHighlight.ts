import { useState } from "react";
import type { SelectOption } from "./Select.shared";

interface Highlight {
  /** The query it was reached in: another one starts it again. */
  query: string;
  value: string | undefined;
  /** By the arrows or the pointer. */
  moved: boolean;
}

export interface UseSearchHighlightParams<TOption extends SelectOption> {
  /** The options shown, already filtered. */
  options: readonly TOption[];
  query: string;
  /** The options of `query` are still to come. */
  pending: boolean;
  /** Position where the highlight starts. */
  defaultIndex: number;
}

export interface SearchHighlight<TOption extends SelectOption> {
  /** `-1` when no option can be chosen. */
  highlightedIndex: number;
  highlightedOption: TOption | undefined;
  /** It is not a leftover of the results of a previous query. */
  settled: boolean;
  moveHighlight: (option: TOption) => void;
}

/** The first option at or after `start` that can be chosen, else the first. */
function findStart(options: readonly SelectOption[], start: number): number {
  const index = options.findIndex(
    (option, position) => position >= start && !option.disabled,
  );
  return index === -1 ? options.findIndex((option) => !option.disabled) : index;
}

/**
 * The highlight of a `SearchList`. It keeps the option rather than its index: a
 * list refreshed under the highlight leaves it on the same one.
 */
export function useSearchHighlight<TOption extends SelectOption>({
  options,
  query,
  pending,
  defaultIndex,
}: UseSearchHighlightParams<TOption>): SearchHighlight<TOption> {
  const [highlight, setHighlight] = useState<Highlight>({
    query,
    value: undefined,
    moved: false,
  });
  const position =
    highlight.query === query && highlight.value !== undefined
      ? options.findIndex(
          (option) => option.value === highlight.value && !option.disabled,
        )
      : -1;
  const highlightedIndex =
    position === -1 ? findStart(options, defaultIndex) : position;
  const highlightedOption = options[highlightedIndex];

  // Kept as it is shown, the first match included. While `pending`, that one
  // belongs to the previous results: the next ones start from their own.
  const moved = highlight.moved && position !== -1;
  const value = pending && !moved ? undefined : highlightedOption?.value;
  if (
    highlight.query !== query ||
    highlight.value !== value ||
    highlight.moved !== moved
  ) {
    setHighlight({ query, value, moved });
  }

  return {
    highlightedIndex,
    highlightedOption,
    settled: !pending || moved,
    moveHighlight: (option) => {
      setHighlight({ query, value: option.value, moved: true });
    },
  };
}
