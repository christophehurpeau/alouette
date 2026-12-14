import { useEffect, useReducer, useRef } from "react";
import type { ButtonState } from "./Button";

export const settledDisplayDurationMs = 4000;

interface PressAsyncState {
  buttonState: ButtonState | undefined;
  error: Error | null;
}

type PressAsyncAction =
  | { type: "pending" }
  | { type: "reject"; error: Error }
  | { type: "resolve" }
  | { type: "settledTimeout" }
  | { type: "start" };

const idleState: PressAsyncState = { buttonState: undefined, error: null };

function pressAsyncReducer(
  previousState: PressAsyncState,
  action: PressAsyncAction,
): PressAsyncState {
  switch (action.type) {
    case "pending":
      return idleState;
    case "start":
      return { buttonState: "loading", error: null };
    case "resolve":
      return { buttonState: "success", error: null };
    case "reject":
      return { buttonState: "failed", error: action.error };
    case "settledTimeout":
      return { buttonState: undefined, error: previousState.error };
    default:
      throw new Error(`Unhandled action: ${JSON.stringify(action)}`);
  }
}

export interface UsePressAsyncResult<T> extends PressAsyncState {
  handlePress: (arg: T) => void;
  /**
   * Derives the button state from work the press did not start (a form
   * submitted by a call of its `submit`), as if `onPress` had returned it. Ignored
   * while a promise is pending, and while `onPress` runs: what a press starts
   * is followed through what `onPress` returns.
   */
  track: (result: unknown) => void;
}

/**
 * Runs `onPress` with the argument `handlePress` receives — a `Button`'s press
 * event, a `SplitButton`'s selected value — and derives the button state from
 * the promise it returns.
 */
export function usePressAsync<T>(
  onPress: (arg: T) => unknown,
): UsePressAsyncResult<T> {
  const [pressAsyncState, dispatch] = useReducer(pressAsyncReducer, idleState);
  const settledTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const loadingTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pendingRef = useRef(false);
  const pressingRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimeout(loadingTimerRef.current);
      clearTimeout(settledTimerRef.current);
    };
  }, []);

  function follow(result: unknown): void {
    clearTimeout(settledTimerRef.current);
    if (!(result instanceof Promise)) return;
    pendingRef.current = true;
    dispatch({ type: "pending" });
    // Let the current microtask queue finish first. Synchronous work wrapped
    // in a Promise (including field validation) needs no loading indicator.
    loadingTimerRef.current = setTimeout(() => {
      dispatch({ type: "start" });
    }, 0);

    function finishPending(): boolean {
      pendingRef.current = false;
      clearTimeout(loadingTimerRef.current);
      return mountedRef.current;
    }

    function scheduleSettledTimeout(): void {
      settledTimerRef.current = setTimeout(() => {
        dispatch({ type: "settledTimeout" });
      }, settledDisplayDurationMs);
    }

    result
      .then(() => {
        if (!finishPending()) return;
        dispatch({ type: "resolve" });
        scheduleSettledTimeout();
      })
      .catch((caughtError: unknown) => {
        if (!finishPending()) return;
        const normalizedError =
          caughtError instanceof Error
            ? caughtError
            : new Error(String(caughtError));
        // oxlint-disable-next-line no-console
        console.error(
          "Unexpected error caught in usePressAsync",
          normalizedError,
        );
        dispatch({ type: "reject", error: normalizedError });
        scheduleSettledTimeout();
      });
  }

  function handlePress(arg: T): void {
    if (pendingRef.current) return;
    pressingRef.current = true;
    let result: unknown;
    try {
      result = onPress(arg);
    } finally {
      pressingRef.current = false;
    }
    follow(result);
  }

  function track(result: unknown): void {
    if (pendingRef.current || pressingRef.current) return;
    follow(result);
  }

  return { ...pressAsyncState, handlePress, track };
}
