export function haveResetKeysChanged(
  previousKeys: readonly unknown[] = [],
  nextKeys: readonly unknown[] = [],
): boolean {
  return (
    previousKeys.length !== nextKeys.length ||
    previousKeys.some((key, index) => !Object.is(key, nextKeys[index]))
  );
}
