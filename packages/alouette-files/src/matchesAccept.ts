import type { FileCandidate } from "./pickedFile";

const matchesMimeType = (mimeType: string, accepted: string): boolean =>
  accepted === "*/*" ||
  accepted === mimeType ||
  (accepted.endsWith("/*") && mimeType.startsWith(accepted.slice(0, -1)));

/**
 * The rule of the `accept` attribute, for the files it does not filter: the
 * dropped ones, and those of the native pickers. An entry is a MIME type, a
 * wildcard (`image/*`) or an extension (`.md`).
 */
export function matchesAccept(
  { name, mimeType }: Pick<FileCandidate, "mimeType" | "name">,
  accept: readonly string[] | undefined,
): boolean {
  if (accept === undefined || accept.length === 0) return true;
  const lowerCaseName = name.toLowerCase();
  const lowerCaseMimeType = mimeType?.toLowerCase();
  return accept.some((entry) => {
    const accepted = entry.toLowerCase();
    if (accepted.startsWith(".")) return lowerCaseName.endsWith(accepted);
    return (
      lowerCaseMimeType === undefined ||
      matchesMimeType(lowerCaseMimeType, accepted)
    );
  });
}
