/** A part of a string, as `String.prototype.slice` takes it. */
export interface TextRange {
  start: number;
  end: number;
}

interface FoldedText {
  text: string;
  /** For each UTF-16 unit of `text`, the part of the original it stands for. */
  sources: TextRange[];
}

// Written as ranges because Hermes has no `\p{…}` on every version an app runs.
// U+3099 and U+309A, the kana voicing marks, and the variation selectors never
// stand alone, but only the accents and the variation selectors are ignored.
const characterRegExp = /[\s\S][\u0300-\u036F\u3099\u309A\uFE00-\uFE0F]*/gu;
const ignoredMarksRegExp = /[\u0300-\u036F\uFE00-\uFE0F]/g;

function foldCharacter(character: string): string {
  return (
    character
      .normalize("NFD")
      .replaceAll(ignoredMarksRegExp, "")
      // Back together what is a letter of its own rather than an accented one:
      // a voiced kana, a Hangul syllable.
      .normalize("NFC")
      // Through the upper case, so "ß" meets "SS" and "ς" meets "σ".
      .toUpperCase()
      .toLowerCase()
  );
}

// One character at a time, so each folded unit keeps the place it comes from:
// folding changes the length ("é" in two code points, "ß" into "ss").
function foldText(original: string): FoldedText {
  let text = "";
  const sources: TextRange[] = [];
  for (const match of original.matchAll(characterRegExp)) {
    const [character] = match;
    const source = { start: match.index, end: match.index + character.length };
    const folded = foldCharacter(character);
    text += folded;
    for (let unit = 0; unit < folded.length; unit += 1) sources.push(source);
  }
  return { text, sources };
}

function mergeRanges(ranges: TextRange[]): TextRange[] {
  const merged: TextRange[] = [];
  for (const range of ranges.toSorted((a, b) => a.start - b.start)) {
    const last = merged.at(-1);
    if (last && range.start <= last.end) {
      last.end = Math.max(last.end, range.end);
    } else {
      merged.push({ ...range });
    }
  }
  return merged;
}

/**
 * Where `query` is found in `text`, ignoring the case and the accents: ranges
 * of the original string, in order, never touching each other.
 *
 * A string is searched as a whole, spaces included; several terms are searched
 * each on their own. A term is literal text, trimmed, and an empty one finds
 * nothing.
 */
export function findTextRanges(
  text: string,
  query: string | readonly string[],
): TextRange[] {
  const terms = (typeof query === "string" ? [query] : query)
    .map((term) => foldText(term.trim()).text)
    .filter((term) => term !== "");
  if (terms.length === 0) return [];

  const folded = foldText(text);
  const ranges: TextRange[] = [];
  for (const term of terms) {
    let index = folded.text.indexOf(term);
    while (index !== -1) {
      const end = index + term.length;
      ranges.push({
        start: folded.sources[index]!.start,
        end: folded.sources[end - 1]!.end,
      });
      index = folded.text.indexOf(term, end);
    }
  }
  return mergeRanges(ranges);
}
