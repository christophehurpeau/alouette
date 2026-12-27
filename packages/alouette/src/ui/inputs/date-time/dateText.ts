import { type DateParts, isoDateFromParts, isoDateParts } from "./isoDate";

/** How a locale writes a date in digits: `31/12/2026`, `12/31/2026`. */
export interface DateTextFormat {
  /** The order of the fields, in letters: `DD/MM/YYYY`. */
  placeholder: string;
  format: (date: string) => string;
  /** `null` when the text is not a date. */
  parse: (text: string) => string | null;
}

type DateField = keyof DateParts;

const sampleDate = new Date(Date.UTC(2001, 10, 22));
const isoSample = "2001-11-22";
const sampleDigits: Record<DateField, string> = {
  year: "2001",
  month: "11",
  day: "22",
};
const fieldLetters: Record<DateField, string> = {
  year: "YYYY",
  month: "MM",
  day: "DD",
};
const allFields: DateField[] = ["year", "month", "day"];

const bidiMarks = /[\u061C\u200E\u200F]/g;
const dateCharacters = /^[\d\s./,-]+$/;
// As POSIX `%y`: 69 to 99 are 1969 to 1999, 00 to 68 are 2000 to 2068.
const firstTwoDigitYearOf1900 = 69;

// The template is read off a formatted sample: Hermes documents `format()`
// only, not `formatToParts()`, and ignores `numberingSystem` on iOS. A sample
// without these digits falls back to the ISO order.
function readSample(locale: string): string {
  const sample = new Intl.DateTimeFormat(locale, {
    calendar: "gregory",
    numberingSystem: "latn",
    timeZone: "UTC",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(sampleDate)
    .replaceAll(bidiMarks, "");
  const positions = allFields.map((field) =>
    sample.indexOf(sampleDigits[field]),
  );
  if (positions.includes(-1)) return isoSample;
  const lastField = allFields[positions.indexOf(Math.max(...positions))]!;
  return sample.slice(
    Math.min(...positions),
    Math.max(...positions) + sampleDigits[lastField].length,
  );
}

function fillTemplate(
  template: string,
  values: Record<DateField, string>,
): string {
  let text = template;
  for (const field of allFields) {
    text = text.replace(sampleDigits[field], values[field]);
  }
  return text;
}

function expandYear(digits: string): number {
  const year = Number(digits);
  if (digits.length !== 2) return year;
  return year + (year >= firstTwoDigitYearOf1900 ? 1900 : 2000);
}

/** `31122026` and `311226`, typed without separators. */
function splitDigits(digits: string, order: DateField[]): string[] | null {
  if (digits.length !== 8 && digits.length !== 6) return null;
  const yearLength = digits.length - 4;
  let rest = digits;
  return order.map((field) => {
    const length = field === "year" ? yearLength : 2;
    const group = rest.slice(0, length);
    rest = rest.slice(length);
    return group;
  });
}

function parseDateText(text: string, localeOrder: DateField[]): string | null {
  if (!dateCharacters.test(text)) return null;
  const typedGroups = text.match(/\d+/g) ?? [];
  const groups =
    typedGroups.length === 1
      ? splitDigits(typedGroups[0], localeOrder)
      : typedGroups;
  if (groups?.length !== 3) return null;
  const order =
    typedGroups.length === 3 && groups[0]!.length === 4
      ? allFields
      : localeOrder;
  const digitsOf = (field: DateField): string => groups[order.indexOf(field)]!;
  const yearDigits = digitsOf("year");
  if (yearDigits.length !== 2 && yearDigits.length !== 4) return null;
  return isoDateFromParts({
    year: expandYear(yearDigits),
    month: Number(digitsOf("month")),
    day: Number(digitsOf("day")),
  });
}

export function createDateTextFormat(locale: string): DateTextFormat {
  const template = readSample(locale);
  const order = allFields.toSorted(
    (a, b) =>
      template.indexOf(sampleDigits[a]) - template.indexOf(sampleDigits[b]),
  );
  return {
    placeholder: fillTemplate(template, fieldLetters),
    format: (date) => {
      const { year, month, day } = isoDateParts(date);
      return fillTemplate(template, {
        year: String(year),
        month: String(month).padStart(2, "0"),
        day: String(day).padStart(2, "0"),
      });
    },
    parse: (text) => parseDateText(text.trim(), order),
  };
}
