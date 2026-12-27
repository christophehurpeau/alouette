import { Clipboard } from "react-native";

/**
 * Puts `text` in the system's clipboard. react-native deprecates its own
 * `Clipboard` and logs it once, but it is the only one that needs no native
 * module of its own: replacing it is a change of this file alone.
 */
export async function writeToClipboard(
  text: Promise<string> | string,
): Promise<void> {
  // oxlint-disable-next-line typescript/no-deprecated -- the alternatives are native modules an app would have to install.
  Clipboard.setString(await text);
}
