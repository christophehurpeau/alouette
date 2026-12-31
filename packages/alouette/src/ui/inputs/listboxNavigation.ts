import type { SelectOption } from "./Select.shared";

/** A page is ten options, as in an open `Select`. */
export type ListboxStep =
  | "first"
  | "last"
  | "next"
  | "nextPage"
  | "previous"
  | "previousPage";

const pageSize = 10;

const offsets = {
  next: 1,
  previous: -1,
  nextPage: pageSize,
  previousPage: -pageSize,
};

function isEnabled(option: SelectOption | undefined): boolean {
  return option !== undefined && option.disabled !== true;
}

/**
 * Where the cursor lands from `current` (-1 for no cursor yet), over the
 * disabled options and without wrapping. Stays put when no enabled option is
 * left that way.
 */
export function moveListboxCursor(
  options: readonly SelectOption[],
  current: number,
  step: ListboxStep,
): number {
  const first = options.findIndex(isEnabled);
  const last = options.findLastIndex(isEnabled);
  if (step === "first") return first;
  if (step === "last") return last;
  const offset = offsets[step];
  if (current === -1) return offset > 0 ? first : last;
  const direction = Math.sign(offset);
  const target = Math.max(0, Math.min(options.length - 1, current + offset));
  for (
    let index = target;
    index >= 0 && index < options.length;
    index += direction
  ) {
    if (isEnabled(options[index])) return index;
  }
  // A page landing on disabled options at the end of the list: the last
  // enabled one before them, still in the direction of the step.
  const edge = direction > 0 ? last : first;
  return (edge - current) * direction > 0 ? edge : current;
}

/**
 * The next enabled option whose label starts with `text`, wrapping. A
 * character, typed once or repeated, looks past the current option, so each
 * press goes on to the next match; a longer text may stay on it.
 */
export function findListboxOption(
  options: readonly SelectOption[],
  current: number,
  text: string,
): number {
  const typed = text.toLowerCase();
  const isRepeated = typed === typed.charAt(0).repeat(typed.length);
  const prefix = isRepeated ? typed.charAt(0) : typed;
  const start = isRepeated ? current + 1 : Math.max(current, 0);
  for (let step = 0; step < options.length; step += 1) {
    const index = (start + step) % options.length;
    const option = options[index];
    if (isEnabled(option) && option?.label.toLowerCase().startsWith(prefix)) {
      return index;
    }
  }
  return -1;
}

/**
 * Selects every enabled option, or clears them when they all are already. A
 * disabled option keeps its state, as does a value the list does not hold.
 */
export function toggleAllListboxValues(
  options: readonly SelectOption[],
  values: readonly string[],
): string[] {
  const enabled = options.filter(isEnabled).map((option) => option.value);
  const missing = enabled.filter((value) => !values.includes(value));
  return missing.length === 0
    ? values.filter((value) => !enabled.includes(value))
    : [...values, ...missing];
}
