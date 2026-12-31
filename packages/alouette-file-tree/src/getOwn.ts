/** The value of a path, which can be `constructor`. */
export const getOwn = <Value>(
  values: Readonly<Record<string, Value>> | undefined,
  path: string,
): Value | undefined =>
  values && Object.hasOwn(values, path) ? values[path] : undefined;
