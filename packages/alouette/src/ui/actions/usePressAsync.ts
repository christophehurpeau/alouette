import { useEffect, useReducer, useRef } from "react";
import type { ButtonState } from "./ButtonStateOverlay";

export const settledDisplayDurationMs = 4000;

/**
 * What a resolved answer is to the user: `"failed"` for a refusal, `"neutral"`
 * for an answer that is neither (a conflict to resolve), shown as nothing.
 */
export type ActionOutcome = "failed" | "neutral" | "success";

interface PressAsyncState {
  buttonState: ButtonState | undefined;
  error: Error | null;
}

type PressAsyncAction =
  | { type: "clear" }
  | { type: "reject"; error: Error }
  | { type: "resolve"; outcome: ActionOutcome }
  | { type: "settledTimeout" }
  | { type: "start" };

const idleState: PressAsyncState = { buttonState: undefined, error: null };

function pressAsyncReducer(
  previousState: PressAsyncState,
  action: PressAsyncAction,
): PressAsyncState {
  switch (action.type) {
    case "clear":
      return idleState;
    case "start":
      return { buttonState: "loading", error: null };
    case "resolve":
      return action.outcome === "neutral"
        ? idleState
        : { buttonState: action.outcome, error: null };
    case "reject":
      return { buttonState: "failed", error: action.error };
    case "settledTimeout":
      return { buttonState: undefined, error: previousState.error };
    default:
      throw new Error(`Unhandled action: ${JSON.stringify(action)}`);
  }
}

export interface UsePressAsyncResult<T> extends PressAsyncState {
  /**
   * Ignored while the previous press is pending. `onSucceeded` runs once
   * `onPress` has returned, or its promise has resolved, unless `outcomeOf`
   * says it did not succeed.
   */
  handlePress: (arg: T, onSucceeded?: () => void) => void;
  /** Clears the last outcome and its error, ignored while a press is pending. */
  reset: () => void;
}

export interface UsePressAsyncOptions<TResult> {
  /**
   * Reads the outcome from what `onPress` answered: `"failed"` for a refusal,
   * which has no error to show, so the caller words it; `"neutral"` to show no
   * outcome icon, when the result shows by itself ("Load more"). Defaults to a
   * success for any answer; a rejection always fails.
   */
  outcomeOf?: (result: Awaited<TResult>) => ActionOutcome;
}

/**
 * Runs `onPress` with the argument `handlePress` receives — a `Button`'s press
 * event, a `SplitButton`'s selected value — and derives the button state from
 * the promise it returns.
 */
export function usePressAsync<T, TResult = unknown>(
  onPress: (arg: T) => TResult,
  { outcomeOf }: UsePressAsyncOptions<TResult> = {},
): UsePressAsyncResult<T> {
  const [pressAsyncState, dispatch] = useReducer(pressAsyncReducer, idleState);
  const settledTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const loadingTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pendingRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimeout(loadingTimerRef.current);
      clearTimeout(settledTimerRef.current);
    };
  }, []);

  function handlePress(arg: T, onSucceeded?: () => void): void {
    if (pendingRef.current) return;
    clearTimeout(settledTimerRef.current);
    const result = onPress(arg);

    function scheduleSettledTimeout(): void {
      settledTimerRef.current = setTimeout(() => {
        dispatch({ type: "settledTimeout" });
      }, settledDisplayDurationMs);
    }

    function settle(outcome: ActionOutcome): void {
      dispatch({ type: "resolve", outcome });
      if (outcome !== "neutral") scheduleSettledTimeout();
      if (outcome === "success") onSucceeded?.();
    }

    if (!(result instanceof Promise)) {
      if (outcomeOf !== undefined) {
        settle(outcomeOf(result as Awaited<TResult>));
        return;
      }
      // Clears a previous failure, whose reset timer was just cancelled.
      dispatch({ type: "clear" });
      onSucceeded?.();
      return;
    }
    pendingRef.current = true;
    dispatch({ type: "clear" });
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

    // Both handlers on `result` itself: a `.catch` chained after `.then` runs
    // one tick late, after the caller's own rejection handler, whose retry
    // would then be ignored as still pending.
    result.then(
      (answer: Awaited<TResult>) => {
        if (!finishPending()) return;
        settle(outcomeOf?.(answer) ?? "success");
      },
      (caughtError: unknown) => {
        const normalizedError =
          caughtError instanceof Error
            ? caughtError
            : new Error(String(caughtError));
        // Unmounted, nothing is left to show it: rethrown, it surfaces as an
        // unhandled rejection instead of vanishing.
        if (!finishPending()) throw normalizedError;
        // oxlint-disable-next-line no-console
        console.error(
          "Unexpected error caught in usePressAsync",
          normalizedError,
        );
        dispatch({ type: "reject", error: normalizedError });
        scheduleSettledTimeout();
      },
    );
  }

  function reset(): void {
    if (pendingRef.current) return;
    clearTimeout(settledTimerRef.current);
    dispatch({ type: "clear" });
  }

  return { ...pressAsyncState, handlePress, reset };
}
