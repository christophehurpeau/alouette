import { scanLines } from "./scanLines";

const definitionLine = /^ {0,3}\[(?!\^)([^\n\]]+)\]:[\t ]*\S/;

const normalizeLabel = (label: string): string =>
  label.trim().replaceAll(/\s+/g, " ").toLowerCase();

/** The lines defining the address of a label (`[guide]: https://…`), by label. */
export type LinkDefinitions = ReadonlyMap<string, string>;

export const collectLinkDefinitions = (text: string): LinkDefinitions => {
  const definitions = new Map<string, string>();
  if (!text.includes("]:")) return definitions;
  for (const line of scanLines(text).lines) {
    const label = line.isCode ? undefined : definitionLine.exec(line.text)?.[1];
    if (label === undefined) continue;
    const key = normalizeLabel(label);
    if (!definitions.has(key)) definitions.set(key, line.text.trim());
  }
  return definitions;
};

/**
 * The definitions a part of the text uses, to parse it with: alone, it does not
 * see those written elsewhere.
 */
export const definitionsUsedIn = (
  source: string,
  definitions: LinkDefinitions,
): string => {
  if (definitions.size === 0) return "";
  const used = new Set<string>();
  for (const [, label = ""] of source.matchAll(/\[([^\n\]]+)\]/g)) {
    const definition = definitions.get(normalizeLabel(label));
    if (definition !== undefined) used.add(definition);
  }
  return [...used].join("\n");
};
