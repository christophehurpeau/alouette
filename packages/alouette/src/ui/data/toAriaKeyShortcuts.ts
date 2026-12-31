import type { KbdKey } from "./resolveKbdKey";

// `aria-keyshortcuts` takes the values of `KeyboardEvent.key`, where a `Kbd`
// also takes what is printed on the key.
const ariaKeys = new Map<KbdKey, string>([
  ["Ctrl", "Control"],
  ["Esc", "Escape"],
  [" ", "Space"],
  ["+", "Plus"],
]);

/** The `aria-keyshortcuts` of the keys a `Kbd` shows. */
export function toAriaKeyShortcuts(
  keys: readonly KbdKey[],
  isApple: boolean,
): string {
  return keys
    .map((key) => {
      if (key === "Mod") return isApple ? "Meta" : "Control";
      return ariaKeys.get(key) ?? key;
    })
    .join("+");
}
