import type { FileRules, Refusal, RefusalReason } from "./admitFiles";
import type { FilePickerLabels } from "./filePickerField.shared";

const shownNamesCount = 3;

function describeNames(names: readonly string[]): string {
  const shown = names.slice(0, shownNamesCount).join(", ");
  const hiddenCount = names.length - shownNamesCount;
  return hiddenCount > 0 ? `${shown} +${hiddenCount}` : shown;
}

/** One line per reason, with the files it refused. */
export function describeRefusals(
  refusals: readonly Refusal[],
  labels: FilePickerLabels,
  { maxFiles = 0, maxSizeBytes = 0 }: FileRules,
): string {
  const reasons: Record<RefusalReason, () => string> = {
    count: () => labels.refusedCount(maxFiles),
    folder: () => labels.refusedFolder,
    size: () => labels.refusedSize(labels.fileSize(maxSizeBytes)),
    type: () => labels.refusedType,
  };
  return refusals
    .map(({ reason, names }) => `${reasons[reason]()}: ${describeNames(names)}`)
    .join("\n");
}
