/**
 * Web only: native renders no element of its own around the dialog panel, see
 * `removeHostDialogRole.web.ts`.
 */
export function removeHostDialogRole(_node: unknown): (() => void) | undefined {
  return undefined;
}
