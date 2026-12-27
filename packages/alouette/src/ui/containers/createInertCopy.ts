interface ScrolledElement {
  element: Element;
  scrollTop: number;
}

export interface InertCopy {
  node: HTMLElement;
  /** To call once the copy is in the page: a detached element does not scroll. */
  restoreScroll: () => void;
}

// What finds or names an element. The other `aria-*` stay: `aria-disabled:`
// and the like style it.
const identifyingAttributes = [
  "id",
  "name",
  "for",
  "role",
  "aria-label",
  "aria-labelledby",
  "aria-describedby",
  "data-testid",
];

/**
 * A picture of a DOM node React is about to remove, to animate its exit: what
 * was typed in it and scrolled is kept, nothing in it can be found, focused or
 * pressed.
 */
export function createInertCopy(original: HTMLElement): InertCopy {
  const node = original.cloneNode(true) as HTMLElement;
  const originals = [original, ...original.querySelectorAll("*")];
  const scrolledElements: ScrolledElement[] = [];
  [node, ...node.querySelectorAll("*")].forEach((element, index) => {
    for (const attribute of identifyingAttributes) {
      element.removeAttribute(attribute);
    }
    const scrollTop = originals[index]?.scrollTop ?? 0;
    if (scrollTop > 0) scrolledElements.push({ element, scrollTop });
  });
  node.setAttribute("aria-hidden", "true");
  node.inert = true;
  return {
    node,
    restoreScroll: () => {
      for (const { element, scrollTop } of scrolledElements) {
        element.scrollTop = scrollTop;
      }
    },
  };
}
