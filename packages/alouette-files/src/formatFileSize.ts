const units = ["B", "KB", "MB", "GB", "TB"];

/** `1.2 MB`. A unit is 1024 of the one before, as a limit is usually written. */
export function formatFileSize(bytes: number): string {
  let value = bytes;
  let unitIndex = 0;
  // On the rounded value, which would otherwise read "1024 KB".
  while (Math.round(value * 10) / 10 >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${Math.round(value * 10) / 10} ${units[unitIndex]!}`;
}
