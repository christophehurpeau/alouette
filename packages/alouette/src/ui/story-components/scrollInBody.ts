/**
 * Makes `body` scroll rather than the window, which `html` keeps from it. The
 * returned function gives the scroll back to the window.
 */
export function scrollInBody(): () => void {
  const { documentElement, body } = document;
  const htmlStyle = documentElement.style.cssText;
  const bodyStyle = body.style.cssText;
  documentElement.style.cssText += "; height: 100%; overflow: hidden";
  body.style.cssText += "; height: 100%; overflow-y: auto";
  return () => {
    documentElement.style.cssText = htmlStyle;
    body.style.cssText = bodyStyle;
  };
}
