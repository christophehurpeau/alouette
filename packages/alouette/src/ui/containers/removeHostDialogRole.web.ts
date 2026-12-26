/**
 * A ref callback for react-native-web's `Modal`, whose root element is a modal
 * `dialog` of its own, unnamed, wrapped around the panel `Modal` labels:
 * assistive tech would meet two nested dialogs. The panel stays the one
 * dialog, since only it can be an `alertdialog`. React sets the role again
 * each time the modal becomes the top one, hence the observer.
 */
export function removeHostDialogRole(node: unknown): (() => void) | undefined {
  if (!(node instanceof HTMLElement)) return undefined;
  const removeRole = (): void => {
    node.removeAttribute("role");
    node.removeAttribute("aria-modal");
  };
  removeRole();
  const observer = new MutationObserver(removeRole);
  observer.observe(node, { attributeFilter: ["role", "aria-modal"] });
  return () => {
    observer.disconnect();
  };
}
