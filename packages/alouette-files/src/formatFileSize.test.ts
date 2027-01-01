import { expect, it } from "vitest";
import { formatFileSize } from "./formatFileSize.ts";

it.each([
  [0, "0 B"],
  [1023, "1023 B"],
  [1024, "1 KB"],
  [1536, "1.5 KB"],
  [1024 * 1024 - 1, "1 MB"],
  [10 * 1024 * 1024, "10 MB"],
  [3 * 1024 ** 5, "3072 TB"],
])("formats %d bytes as %s", (bytes, expected) => {
  expect(formatFileSize(bytes)).toBe(expected);
});

it.each([
  ["en-US", 1536, "1.5 KB"],
  ["fr-FR", 1536, "1,5 KB"],
  ["fr-FR", 1024, "1 KB"],
  ["fr-FR", 3 * 1024 ** 5, "3072 TB"],
])("formats in %s %d bytes as %s", (locale, bytes, expected) => {
  expect(formatFileSize(bytes, locale)).toBe(expected);
});
