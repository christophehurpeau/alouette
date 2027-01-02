// Stands in for `storybook/test` (see rspress.config.ts): the stories shown as
// examples import it for their `play`, which the site never runs.
function unavailable(): never {
  throw new Error("storybook/test is not available in the documentation site");
}

/** A story's `args` may hold a spy (`onPress: fn()`): here, a handler doing nothing. */
export function fn(): () => void {
  return () => {};
}

export const expect = unavailable;
export const mocked = unavailable;
export const fireEvent = unavailable;
export const screen = unavailable;
export const spyOn = unavailable;
export const userEvent = unavailable;
export const waitFor = unavailable;
export const within = unavailable;
