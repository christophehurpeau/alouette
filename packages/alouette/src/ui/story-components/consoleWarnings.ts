const messages: string[] = [];

/**
 * The `beforeEach` of a story asserting a development warning: it fires as the
 * component mounts, before `play` could spy on it.
 */
export function silenceConsoleWarnings(): () => void {
  const { warn } = console;
  messages.length = 0;
  console.warn = (message: unknown) => {
    messages.push(String(message));
  };
  return () => {
    console.warn = warn;
  };
}

export function countWarnings(text: string): number {
  return messages.filter((message) => message.includes(text)).length;
}

/** A production build (`storybook build`, as Chromatic runs) drops the checks. */
export function expectedWarnings(count: number): number {
  return process.env.NODE_ENV === "production" ? 0 : count;
}
