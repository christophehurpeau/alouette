import { matchesAccept } from "./matchesAccept";
import type { FileCandidate, PickedFile } from "./pickedFile";

export type RefusalReason = "count" | "folder" | "size" | "type";

/** The files refused for one reason, in the order they were picked. */
export interface Refusal {
  reason: RefusalReason;
  names: string[];
}

export interface FileRules {
  accept?: readonly string[];
  maxFiles?: number;
  maxSizeBytes?: number;
}

interface AdmitFilesParams extends FileRules {
  files: readonly PickedFile[];
  candidates: readonly FileCandidate[];
}

export interface AdmitFilesResult {
  /** `files` itself when nothing was admitted. */
  files: readonly PickedFile[];
  refusals: Refusal[];
}

/**
 * How many files can still be picked. A field of one file always has room: the
 * next one takes the place of the one it holds.
 */
export function remainingCapacity(
  count: number,
  maxFiles: number | undefined,
): number {
  if (maxFiles === undefined) return Number.POSITIVE_INFINITY;
  return maxFiles === 1 ? 1 : Math.max(0, maxFiles - count);
}

let lastPickedFileId = 0;

function toPickedFile({
  isFolder: _isFolder,
  mimeType,
  ...candidate
}: FileCandidate): PickedFile {
  lastPickedFileId += 1;
  return {
    id: `picked-${lastPickedFileId}`,
    ...candidate,
    mimeType: mimeType === "" ? undefined : mimeType,
  };
}

/** Applies the rules of the field to what was picked or dropped. */
export function admitFiles({
  files,
  candidates,
  accept,
  maxFiles,
  maxSizeBytes,
}: AdmitFilesParams): AdmitFilesResult {
  const capacity = remainingCapacity(files.length, maxFiles);
  const admitted: PickedFile[] = [];
  const namesByReason = new Map<RefusalReason, string[]>();

  // The count comes last: a file refused for what it is takes no one's place.
  const refusalReasonOf = (
    candidate: FileCandidate,
  ): RefusalReason | undefined => {
    if (candidate.isFolder) return "folder";
    if (!matchesAccept(candidate, accept)) return "type";
    if (
      maxSizeBytes !== undefined &&
      candidate.size !== undefined &&
      candidate.size > maxSizeBytes
    ) {
      return "size";
    }
    return admitted.length >= capacity ? "count" : undefined;
  };

  for (const candidate of candidates) {
    const reason = refusalReasonOf(candidate);
    if (reason === undefined) {
      admitted.push(toPickedFile(candidate));
    } else {
      const names = namesByReason.get(reason) ?? [];
      names.push(candidate.name);
      namesByReason.set(reason, names);
    }
  }

  const kept = maxFiles === 1 ? [] : files;
  return {
    files: admitted.length === 0 ? files : [...kept, ...admitted],
    refusals: [...namesByReason].map(([reason, names]) => ({ reason, names })),
  };
}
