import {
  type ComponentRef,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
} from "react";
import type { View as RNView } from "react-native";
import type { SelectOption } from "./Select.shared";
import {
  type ListboxStep,
  findListboxOption,
  moveListboxCursor,
} from "./listboxNavigation";
import type { ListboxCursor, UseListboxCursorParams } from "./useListboxCursor";

const stepsByKey: Partial<Record<string, ListboxStep>> = {
  ArrowDown: "next",
  ArrowUp: "previous",
  PageDown: "nextPage",
  PageUp: "previousPage",
  Home: "first",
  End: "last",
};

const arrowKeys = new Set(["ArrowDown", "ArrowUp"]);

// The pause after which a typed character starts a new search, as in `Select`.
const typeaheadDelayMs = 500;

interface CursorState {
  /** By value, so it follows its option when the list changes. */
  value: string | undefined;
  /** Painted: under the pointer, or reached with the keyboard. */
  shown: boolean;
}

const nothingTyped = { text: "", at: 0 };
const noCursor: CursorState = { value: undefined, shown: false };

function readOptions(list: HTMLElement): HTMLElement[] {
  return [...list.querySelectorAll<HTMLElement>('[role="option"]')];
}

/** By the least scroll, a group's header coming with its first option. */
function scrollOptionIntoView(list: HTMLElement, index: number): void {
  const option = readOptions(list)[index];
  if (!option) return;
  const group = option.closest<HTMLElement>('[role="group"]');
  if (
    group &&
    list.contains(group) &&
    group.querySelector('[role="option"]') === option
  ) {
    const headerId = group.getAttribute("aria-labelledby");
    if (headerId) {
      list.ownerDocument
        .getElementById(headerId)
        ?.scrollIntoView({ block: "nearest" });
    }
  }
  option.scrollIntoView({ block: "nearest" });
}

/**
 * The model of the selects: the list holds the focus and points at the option
 * under the cursor with `aria-activedescendant`. The arrows, Page Up / Page
 * Down, Home / End and type-ahead move the cursor, and so does the pointer;
 * only Space, Enter or a press selects, since selecting may load what the
 * option stands for. With several values, Shift and an arrow toggles the option
 * it moves to, and Ctrl (Cmd) + A toggles them all.
 */
export function useListboxCursor({
  options,
  selectedValues,
  multiple,
  disabled,
  onPick,
  onToggleAll,
}: UseListboxCursorParams): ListboxCursor {
  const listId = useId();
  const [listNode, setListNode] = useState<ComponentRef<typeof RNView> | null>(
    null,
  );
  const [cursor, setCursor] = useState(noCursor);
  const isKeyboardRef = useRef(false);
  const pointerRef = useRef({ x: -1, y: -1 });
  const typedRef = useRef(nothingTyped);

  const cursorIndex = options.findIndex(
    (option) => option.value === cursor.value,
  );

  const moveWithKeyboard = (list: HTMLElement, index: number): void => {
    isKeyboardRef.current = true;
    setCursor({ value: options[index]?.value, shown: true });
    scrollOptionIntoView(list, index);
  };

  /** The enabled option under the pointer. */
  const optionAt = (
    list: HTMLElement,
    event: PointerEvent,
  ): SelectOption | undefined => {
    const row = (event.target as HTMLElement).closest<HTMLElement>(
      '[role="option"]',
    );
    if (!row) return undefined;
    const option = options[readOptions(list).indexOf(row)];
    return option?.disabled ? undefined : option;
  };

  const onFocusIn = useEffectEvent(
    (list: HTMLElement, event: FocusEvent): void => {
      // A press focuses the option or the scroller under it: the list takes it.
      if (event.target !== list) {
        list.focus({ preventScroll: true });
        return;
      }
      if (list.contains(event.relatedTarget as Node | null)) return;
      if (!list.matches(":focus-visible")) return;
      const selectedIndex = options.findIndex(
        (option) => !option.disabled && selectedValues.includes(option.value),
      );
      moveWithKeyboard(
        list,
        selectedIndex === -1
          ? moveListboxCursor(options, -1, "first")
          : selectedIndex,
      );
    },
  );

  const onFocusOut = useEffectEvent(
    (list: HTMLElement, event: FocusEvent): void => {
      if (list.contains(event.relatedTarget as Node | null)) return;
      isKeyboardRef.current = false;
      typedRef.current = nothingTyped;
      setCursor(noCursor);
    },
  );

  const onKeyDown = useEffectEvent(
    (list: HTMLElement, event: KeyboardEvent): void => {
      if (event.altKey) return;
      if (event.ctrlKey || event.metaKey) {
        if (multiple && event.key.toLowerCase() === "a") {
          event.preventDefault();
          onToggleAll();
        }
        return;
      }

      const step = stepsByKey[event.key];
      if (step !== undefined) {
        event.preventDefault();
        typedRef.current = nothingTyped;
        const index = moveListboxCursor(options, cursorIndex, step);
        moveWithKeyboard(list, index);
        const option = options[index];
        if (
          multiple &&
          event.shiftKey &&
          arrowKeys.has(event.key) &&
          option &&
          index !== cursorIndex
        ) {
          onPick(option.value);
        }
        return;
      }

      const typed = typedRef.current;
      const typedText =
        event.timeStamp - typed.at < typeaheadDelayMs ? typed.text : "";
      // A space goes on with the label being typed, if any.
      if (event.key === "Enter" || (event.key === " " && typedText === "")) {
        event.preventDefault();
        typedRef.current = nothingTyped;
        const option = options[cursorIndex];
        if (!option || option.disabled) return;
        moveWithKeyboard(list, cursorIndex);
        onPick(option.value);
        return;
      }

      if (event.key.length !== 1) return;
      event.preventDefault();
      const text = typedText + event.key;
      typedRef.current = { text, at: event.timeStamp };
      const index = findListboxOption(options, cursorIndex, text);
      if (index !== -1) moveWithKeyboard(list, index);
    },
  );

  const onPointerMove = useEffectEvent(
    (list: HTMLElement, event: PointerEvent): void => {
      if (event.pointerType === "touch") return;
      const { x, y } = pointerRef.current;
      pointerRef.current = { x: event.clientX, y: event.clientY };
      // The keyboard scrolled the rows under a still pointer, which browsers
      // report as a move: it would take the cursor back.
      if (isKeyboardRef.current && x === event.clientX && y === event.clientY) {
        return;
      }
      const option = optionAt(list, event);
      if (!option) {
        setCursor((current) =>
          current.shown === isKeyboardRef.current
            ? current
            : { ...current, shown: isKeyboardRef.current },
        );
        return;
      }
      if (cursor.value !== option.value || !cursor.shown) {
        setCursor({ value: option.value, shown: true });
      }
    },
  );

  const onPointerDown = useEffectEvent(
    (list: HTMLElement, event: PointerEvent): void => {
      isKeyboardRef.current = false;
      const option = optionAt(list, event);
      // The keyboard goes on from the pressed option. A finger leaves nothing
      // lit behind it.
      if (option) {
        setCursor({
          value: option.value,
          shown: event.pointerType !== "touch",
        });
      }
    },
  );

  const onPointerLeave = useEffectEvent((): void => {
    setCursor((current) => ({ ...current, shown: isKeyboardRef.current }));
  });

  useEffect(() => {
    const list = listNode as HTMLElement | null;
    if (!list || disabled) return undefined;
    const controller = new AbortController();
    const { signal } = controller;
    const listen = <TName extends keyof HTMLElementEventMap>(
      name: TName,
      handler: (list: HTMLElement, event: HTMLElementEventMap[TName]) => void,
    ): void => {
      list.addEventListener(
        name,
        (event) => {
          handler(list, event);
        },
        { signal },
      );
    };
    listen("focusin", (...params) => {
      onFocusIn(...params);
    });
    listen("focusout", (...params) => {
      onFocusOut(...params);
    });
    listen("keydown", (...params) => {
      onKeyDown(...params);
    });
    listen("pointermove", (...params) => {
      onPointerMove(...params);
    });
    listen("pointerdown", (...params) => {
      onPointerDown(...params);
    });
    listen("pointerleave", () => {
      onPointerLeave();
    });
    return () => {
      controller.abort();
    };
  }, [listNode, disabled]);

  const optionId = (index: number): string => `${listId}-option-${index}`;

  return {
    listRef: setListNode,
    listProps: {
      // A disabled field leaves the tab order, as a disabled `Select` does.
      tabIndex: disabled ? -1 : 0,
      "aria-activedescendant":
        cursorIndex === -1 || disabled ? undefined : optionId(cursorIndex),
    },
    // A browser makes a scroller a Tab stop when nothing in it is one.
    scrollerProps: { tabIndex: -1 },
    getOptionProps: (index) => ({
      id: optionId(index),
      tabIndex: -1,
      highlighted: cursor.shown && !disabled && index === cursorIndex,
    }),
  };
}
