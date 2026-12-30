let pendingEscapeKeyUp: AbortController | undefined;

/**
 * react-native-web's `Modal` closes on the `keyup` of Escape, listening on the
 * document (`ModalContent`): the keyup of an Escape that a popover or a field
 * inside a dialog has answered would close the dialog as well. It is stopped on
 * `window`, in the capture phase, before it reaches the document. Shared by
 * every caller: a keyup is swallowed once, however many of them saw the
 * keydown.
 */
export function swallowNextEscapeKeyUp(): void {
  if (pendingEscapeKeyUp) return;
  const controller = new AbortController();
  pendingEscapeKeyUp = controller;
  controller.signal.addEventListener("abort", () => {
    pendingEscapeKeyUp = undefined;
  });
  window.addEventListener(
    "keyup",
    (event) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      controller.abort();
    },
    { capture: true, signal: controller.signal },
  );
  // The key may be released in another window, which no keyup reports.
  window.addEventListener(
    "blur",
    () => {
      controller.abort();
    },
    { signal: controller.signal },
  );
}
