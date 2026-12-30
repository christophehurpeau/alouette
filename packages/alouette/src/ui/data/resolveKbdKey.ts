/** The key names `Kbd` resolves, after `KeyboardEvent.key`. */
export type KbdNamedKey =
  | "Alt"
  | "ArrowDown"
  | "ArrowLeft"
  | "ArrowRight"
  | "ArrowUp"
  | "Control"
  | "Enter"
  /** The platform's main modifier: Command on Apple's, Control elsewhere. */
  | "Mod"
  | "Shift";

/** A named key, or the text on any other key: `"K"`, `"Esc"`, `"F5"`. */
export type KbdKey = KbdNamedKey | (string & {});

/** The keys that have a name of their own once the platform is known. */
export type KbdLabelledKey = "Command" | "Option" | Exclude<KbdNamedKey, "Mod">;

export type KbdKeyLabels = Partial<Record<KbdLabelledKey, string>>;

/** What a keyboard prints on a key instead of its name. */
export type KbdSymbol = "←" | "↑" | "→" | "↓" | "↵" | "⇧" | "⌃" | "⌘" | "⌥";

export interface ResolvedKbdKey {
  /** The name of the key: read aloud, and shown when there is no `symbol`. */
  label: string;
  symbol?: KbdSymbol;
}

interface KeyDefinition {
  id: KbdLabelledKey;
  label: string;
  symbol?: KbdSymbol;
}

const arrowKeys: [KbdNamedKey, KeyDefinition][] = [
  ["ArrowUp", { id: "ArrowUp", label: "Up arrow", symbol: "↑" }],
  ["ArrowDown", { id: "ArrowDown", label: "Down arrow", symbol: "↓" }],
  ["ArrowLeft", { id: "ArrowLeft", label: "Left arrow", symbol: "←" }],
  ["ArrowRight", { id: "ArrowRight", label: "Right arrow", symbol: "→" }],
];

// Apple prints symbols on its modifiers, the other keyboards print words.
const appleKeys = new Map<string, KeyDefinition>([
  ...arrowKeys,
  ["Mod", { id: "Command", label: "Command", symbol: "⌘" }],
  ["Control", { id: "Control", label: "Control", symbol: "⌃" }],
  ["Alt", { id: "Option", label: "Option", symbol: "⌥" }],
  ["Shift", { id: "Shift", label: "Shift", symbol: "⇧" }],
  ["Enter", { id: "Enter", label: "Return", symbol: "↵" }],
]);

const otherKeys = new Map<string, KeyDefinition>([
  ...arrowKeys,
  ["Mod", { id: "Control", label: "Ctrl" }],
  ["Control", { id: "Control", label: "Ctrl" }],
  ["Alt", { id: "Alt", label: "Alt" }],
  ["Shift", { id: "Shift", label: "Shift" }],
  ["Enter", { id: "Enter", label: "Enter" }],
]);

export function resolveKbdKey(
  key: KbdKey,
  isApple: boolean,
  keyLabels: KbdKeyLabels = {},
): ResolvedKbdKey {
  const definition = (isApple ? appleKeys : otherKeys).get(key);
  if (!definition) return { label: key };
  const { id, label, symbol } = definition;
  return { label: keyLabels[id] ?? label, symbol };
}
