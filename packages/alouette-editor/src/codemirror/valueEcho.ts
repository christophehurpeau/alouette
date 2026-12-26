import type { Text } from "@codemirror/state";

/**
 * Tells a `value` the app changed from one it is only giving back. React renders
 * after the keystroke that called `onChange`, so when typing goes faster than the
 * renders, `value` comes back older than the document: applying it would erase
 * what was typed since.
 */
export interface ValueEcho {
  /** The document `onChange` was called with. */
  reported: (doc: Text) => void;
  /** Whether `value` comes from the app, to be applied to the document. */
  isFromApp: (value: string) => boolean;
}

export const createValueEcho = (initialValue: string): ValueEcho => {
  let lastValue = initialValue;
  // documents rather than strings: successive ones share their unchanged parts
  let pending: Text[] = [];
  return {
    reported: (doc) => {
      pending.push(doc);
    },
    isFromApp: (value) => {
      if (value === lastValue) return false;
      lastValue = value;
      const echoed = pending.findLastIndex(
        (doc) => doc.length === value.length && doc.toString() === value,
      );
      pending = echoed === -1 ? [] : pending.slice(echoed + 1);
      return echoed === -1;
    },
  };
};
