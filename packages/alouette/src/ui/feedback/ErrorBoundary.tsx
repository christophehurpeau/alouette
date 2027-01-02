import { ArrowClockwiseRegularIcon } from "alouette-icons/phosphor-icons/ArrowClockwise";
import { WarningDuotoneIcon } from "alouette-icons/phosphor-icons/Warning";
import {
  Component,
  type ComponentRef,
  type ErrorInfo,
  type ReactNode,
  type RefObject,
  createRef,
} from "react";
import type { Text as RNText } from "react-native";
import { Button } from "../actions/Button";
import { AccentScope } from "../containers/AccentScope";
import { Icon } from "../primitives/Icon";
import { Paragraph, Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { ErrorMessage } from "./Message";
import { haveResetKeysChanged } from "./haveResetKeysChanged";
import { focusTargetProps, getFocusedNode, moveLostFocus } from "./lostFocus";

export interface ErrorFallbackParams {
  /** What was thrown, which is not always an `Error`. */
  error: unknown;
  /** Renders the children again. */
  reset: () => void;
}

type TitleRef = RefObject<ComponentRef<typeof RNText> | null>;

interface CatchBoundaryProps {
  children: ReactNode;
  onError?: (error: unknown, info: ErrorInfo) => void;
  resetKeys?: readonly unknown[];
  renderFallback: (
    params: ErrorFallbackParams & { titleRef: TitleRef },
  ) => ReactNode;
}

interface CatchBoundaryState {
  // Wrapped: `null` and `undefined` can be thrown too.
  caught: { error: unknown } | null;
}

// A class because React has no hook to catch a render error.
class CatchBoundary extends Component<CatchBoundaryProps, CatchBoundaryState> {
  override state: CatchBoundaryState = { caught: null };

  private readonly titleRef: TitleRef = createRef();

  static getDerivedStateFromError(error: unknown): CatchBoundaryState {
    return { caught: { error } };
  }

  // The last moment the failed children are still in the document, so the
  // focus they held can be told from one that was elsewhere.
  override getSnapshotBeforeUpdate(): unknown {
    return getFocusedNode();
  }

  override componentDidUpdate(
    previousProps: CatchBoundaryProps,
    previousState: CatchBoundaryState,
    previouslyFocused: unknown,
  ): void {
    const { caught } = this.state;
    if (caught === null) return;
    if (caught !== previousState.caught) {
      moveLostFocus(previouslyFocused, this.titleRef.current);
      return;
    }
    // Only an error already on screen: one thrown by the render that brought
    // the new keys is theirs, and resetting it would loop.
    if (haveResetKeysChanged(previousProps.resetKeys, this.props.resetKeys)) {
      this.reset();
    }
  }

  override componentDidCatch(error: unknown, info: ErrorInfo): void {
    this.props.onError?.(error, info);
  }

  private readonly reset = (): void => {
    this.setState({ caught: null });
  };

  override render(): ReactNode {
    const { caught } = this.state;
    if (caught === null) return this.props.children;
    return this.props.renderFallback({
      error: caught.error,
      reset: this.reset,
      titleRef: this.titleRef,
    });
  }
}

export type ErrorBoundaryVariant = "compact" | "region";

interface ErrorFallbackProps {
  variant: ErrorBoundaryVariant;
  title: string;
  message: string | undefined;
  retryLabel: string;
  onRetry: () => void;
  titleRef: TitleRef;
}

function ErrorFallback({
  variant,
  title,
  message,
  retryLabel,
  onRetry,
  titleRef,
}: ErrorFallbackProps): ReactNode {
  // Neutral: retrying is not a dangerous action, and the banner is an accented
  // ground a tonal button of the same accent dissolves into.
  const retryButton = (
    <Button
      accent="neutral"
      icon={<ArrowClockwiseRegularIcon />}
      text={retryLabel}
      onPress={onRetry}
    />
  );

  // The title takes the focus, never the button: moved there while Enter is
  // still down in a field, the same key press would run the retry.
  if (variant === "compact") {
    return (
      <ErrorMessage role="alert" size="sm" variant="flat" actions={retryButton}>
        <Text
          ref={titleRef}
          {...focusTargetProps}
          className="font-body-bold rounded-xs focus-visible:focus-ring"
        >
          {title}
        </Text>
        {message ? `\n${message}` : null}
      </ErrorMessage>
    );
  }

  return (
    <AccentScope accent="danger">
      <View
        role="alert"
        // role alone is web only: Android announces through aria-live.
        aria-live="assertive"
        className="items-center gap-m py-xl"
      >
        <View className="items-center gap-sm">
          <Icon
            icon={<WarningDuotoneIcon />}
            size={48}
            className="text-accent"
          />
          <Text
            ref={titleRef}
            role="heading"
            aria-level={2}
            {...focusTargetProps}
            className="text-center font-heading-bold text-lg rounded-xs focus-visible:focus-ring"
          >
            {title}
          </Text>
          {message ? (
            <Paragraph className="text-center text-muted">{message}</Paragraph>
          ) : null}
        </View>
        {retryButton}
      </View>
    </AccentScope>
  );
}

export interface ErrorBoundaryProps {
  children: ReactNode;
  /**
   * Reports the error, once each time one is caught. React logs it either way.
   */
  onError?: (error: unknown, info: ErrorInfo) => void;
  /**
   * What the children render from (a route param, a query key). When one
   * changes while the error is shown, the children are rendered again.
   */
  resetKeys?: readonly unknown[];
  /**
   * "region" (default) is centered where a route's content would have been.
   * "compact" is a banner for the content of a card.
   */
  variant?: ErrorBoundaryVariant;
  title?: string;
  /**
   * The explanation under the title. Without it only the title is shown: the
   * message of an unknown error is not written for the user.
   */
  errorToMessage?: (error: unknown) => string;
  retryLabel?: string;
  /**
   * Replaces the default state, and with it `variant`, `title`,
   * `errorToMessage` and `retryLabel`.
   */
  renderFallback?: (params: ErrorFallbackParams) => ReactNode;
}

/**
 * Shows an error state with a retry in place of children that throw while
 * rendering, and leaves the rest of the screen in use.
 *
 * It does not catch what throws outside of rendering, an event handler or a
 * promise, nor its own fallback, whose error goes to the next boundary up.
 */
export function ErrorBoundary({
  children,
  onError,
  resetKeys,
  variant = "region",
  title = "Something went wrong",
  errorToMessage,
  retryLabel = "Try again",
  renderFallback,
}: ErrorBoundaryProps): ReactNode {
  return (
    <CatchBoundary
      resetKeys={resetKeys}
      renderFallback={({ error, reset, titleRef }) =>
        renderFallback ? (
          renderFallback({ error, reset })
        ) : (
          <ErrorFallback
            variant={variant}
            title={title}
            message={errorToMessage?.(error)}
            retryLabel={retryLabel}
            titleRef={titleRef}
            onRetry={reset}
          />
        )
      }
      onError={onError}
    >
      {children}
    </CatchBoundary>
  );
}
