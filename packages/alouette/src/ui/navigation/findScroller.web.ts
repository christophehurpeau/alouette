function isScroller(element: Element): boolean {
  return (
    element.scrollHeight - element.clientHeight > 1 &&
    /auto|scroll/.test(getComputedStyle(element).overflowY)
  );
}

/**
 * What scrolls `content`: the closest scroll container around it, or the window.
 * Looked up rather than asked for as a prop: an app shell owns its scroll
 * container, out of the reach of the screen that renders the component.
 */
export function findScroller(content: Element): Element {
  let ancestor = content.parentElement;
  while (ancestor && ancestor !== document.body) {
    if (isScroller(ancestor)) return ancestor;
    ancestor = ancestor.parentElement;
  }
  // The overflow of `body` is the window's, unless `html` has one of its own.
  if (
    getComputedStyle(document.documentElement).overflowY !== "visible" &&
    isScroller(document.body)
  ) {
    return document.body;
  }
  return document.scrollingElement ?? document.documentElement;
}
