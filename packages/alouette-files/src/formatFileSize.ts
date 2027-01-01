const units = ["B", "KB", "MB", "GB", "TB"];

/**
 * `1.2 MB`, or `1,2 MB` in a `locale` (a BCP 47 tag) that writes decimals with
 * a comma. A unit is 1024 of the one before, as a limit is usually written.
 */
export function formatFileSize(bytes: number, locale?: string): string {
  let value = bytes;
  let unitIndex = 0;
  // On the rounded value, which would otherwise read "1024 KB".
  while (Math.round(value * 10) / 10 >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  const rounded = Math.round(value * 10) / 10;
  const text =
    locale === undefined
      ? String(rounded)
      : new Intl.NumberFormat(locale, {
          numberingSystem: "latn",
          useGrouping: false,
        }).format(rounded);
  return `${text} ${units[unitIndex]!}`;
}
