import { isoTimeFromParts, isoTimeParts } from "./isoTime";

/** `h12` counts 12, 1 … 11 with AM and PM; `h23` counts 0 … 23. */
export type HourCycle = "h12" | "h23";

export type DayPeriod = "am" | "pm";

export interface TimeTextFormat {
  hourCycle: HourCycle;
  /** The locale's own AM and PM. */
  periodLabels: Record<DayPeriod, string>;
  placeholder: string;
  format: (time: string) => string;
  /** `null` when the text is not a time. */
  parse: (text: string) => string | null;
}

const sampleTime = (hour: number): Date =>
  new Date(Date.UTC(2001, 0, 1, hour, 5));

const clockPattern = /\d+\D*\d+/;
const separatedTime = /^(\d{1,2})(?:\s*[.:h]\s*(\d{2})?)?$/;
const compactTime = /^(\d{1,2})(\d{2})$/;

const normalize = (text: string): string =>
  text.replaceAll(/\s+/g, " ").trim().toLowerCase();

function readHourCycle(locale: string): HourCycle {
  const afternoon = new Intl.DateTimeFormat(locale, {
    numberingSystem: "latn",
    timeZone: "UTC",
    hour: "numeric",
    minute: "2-digit",
  }).format(sampleTime(13));
  return afternoon.includes("13") ? "h23" : "h12";
}

interface PeriodFormat {
  labels: Record<DayPeriod, string>;
  /** Before the digits in some locales: `오후 2:30`. */
  leading: boolean;
}

// Read off formatted samples, for the reason given in dateText.ts.
function readPeriodFormat(locale: string): PeriodFormat {
  const formatter = new Intl.DateTimeFormat(locale, {
    numberingSystem: "latn",
    timeZone: "UTC",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  const morning = formatter.format(sampleTime(9));
  const readLabel = (sample: string, fallback: string): string =>
    sample.replace(clockPattern, "").trim() || fallback;
  return {
    labels: {
      am: readLabel(morning, "AM"),
      pm: readLabel(formatter.format(sampleTime(21)), "PM"),
    },
    leading: !/^\d/.test(morning.trim()) && clockPattern.test(morning),
  };
}

export function hourInPeriod(hour: number): number {
  return hour % 12 === 0 ? 12 : hour % 12;
}

export function periodOf(hour: number): DayPeriod {
  return hour < 12 ? "am" : "pm";
}

export function hourFromPeriod(hour12: number, period: DayPeriod): number {
  return (hour12 % 12) + (period === "pm" ? 12 : 0);
}

interface SplitText {
  clock: string;
  period: DayPeriod | null;
}

function splitPeriod(
  text: string,
  labels: Record<DayPeriod, string>,
): SplitText {
  const markers: [DayPeriod, string][] = [
    ["am", normalize(labels.am)],
    ["pm", normalize(labels.pm)],
    ["am", "a.m."],
    ["pm", "p.m."],
    ["am", "am"],
    ["pm", "pm"],
    ["am", "a"],
    ["pm", "p"],
  ];
  for (const [period, marker] of markers) {
    if (text.endsWith(marker)) {
      return { clock: text.slice(0, -marker.length).trim(), period };
    }
    if (text.startsWith(marker)) {
      return { clock: text.slice(marker.length).trim(), period };
    }
  }
  return { clock: text, period: null };
}

function parseTimeText(
  text: string,
  labels: Record<DayPeriod, string>,
): string | null {
  const { clock, period } = splitPeriod(normalize(text), labels);
  const match = separatedTime.exec(clock) ?? compactTime.exec(clock);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2] ?? 0);
  if (period === null) return isoTimeFromParts({ hour, minute });
  if (hour < 1 || hour > 12) return null;
  return isoTimeFromParts({ hour: hourFromPeriod(hour, period), minute });
}

export function createTimeTextFormat(
  locale: string,
  forcedHourCycle?: HourCycle,
): TimeTextFormat {
  const hourCycle = forcedHourCycle ?? readHourCycle(locale);
  const { labels, leading } = readPeriodFormat(locale);
  const withPeriod = (clock: string, period: string): string =>
    leading ? `${period} ${clock}` : `${clock} ${period}`;
  return {
    hourCycle,
    periodLabels: labels,
    placeholder: hourCycle === "h23" ? "HH:MM" : withPeriod("HH:MM", labels.am),
    format: (time) => {
      if (hourCycle === "h23") return time;
      const { hour } = isoTimeParts(time);
      return withPeriod(
        `${hourInPeriod(hour)}${time.slice(2)}`,
        labels[periodOf(hour)],
      );
    },
    parse: (text) => parseTimeText(text, labels),
  };
}
