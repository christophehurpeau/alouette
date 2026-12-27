export interface TimeParts {
  /** 0 to 23. */
  hour: number;
  minute: number;
}

export interface TimeRules {
  /** First time that can be chosen, `HH:mm`. */
  min?: string;
  /** Last time that can be chosen, `HH:mm`. */
  max?: string;
}

const isoTimePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const minutesInHour = 60;

const pad = (value: number): string => String(value).padStart(2, "0");

export function isIsoTime(value: string | null | undefined): value is string {
  return value != null && isoTimePattern.test(value);
}

export function isoTimeFromParts({ hour, minute }: TimeParts): string | null {
  const time = `${pad(hour)}:${pad(minute)}`;
  return isIsoTime(time) ? time : null;
}

export function isoTimeParts(time: string): TimeParts {
  const [hour, minute] = time.split(":").map(Number) as [number, number];
  return { hour, minute };
}

export function clampTime(time: string, { min, max }: TimeRules): string {
  if (min !== undefined && time < min) return min;
  if (max !== undefined && time > max) return max;
  return time;
}

export function isTimeAvailable(time: string, rules: TimeRules): boolean {
  return clampTime(time, rules) === time;
}

/** Whether some minute of the hour is between `min` and `max`. */
export function isHourAvailable(
  hour: number,
  { min, max }: TimeRules,
): boolean {
  const prefix = pad(hour);
  return (
    (min === undefined || `${prefix}:59` >= min) &&
    (max === undefined || `${prefix}:00` <= max)
  );
}

/** The minutes of an hour, every `step`, and `current` when it is off them. */
export function minuteOptions(
  step: number,
  current: number | undefined,
): number[] {
  const minutes = new Set<number>(current === undefined ? [] : [current]);
  for (let minute = 0; minute < minutesInHour; minute += step) {
    minutes.add(minute);
  }
  return [...minutes].toSorted((a, b) => a - b);
}
