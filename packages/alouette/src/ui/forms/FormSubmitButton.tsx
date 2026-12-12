import { type ReactNode, use, useEffect, useEffectEvent } from "react";
import { Button } from "../actions/Button";
import { CollapsibleErrorMessage } from "../actions/CollapsibleErrorMessage";
import { usePressAsync } from "../actions/usePressAsync";
import { View } from "../primitives/View";
import { FormSubmissionContext } from "./FormSubmissionContext";

export interface FormSubmitButtonProps {
  label: string;
  /**
   * Called on a press of the button only, never for a submission started
   * elsewhere (a call of `submit` by the app), which the button follows all
   * the same. Normally the `Form`'s `submit`.
   */
  onPress: () => Promise<void>;
  /**
   * Maps a submit failure to displayed text. Required rather than
   * defaulted, since a library-provided default could only ever be a
   * hardcoded English string — not translatable. Check
   * `error instanceof FormValidationError` to render a "fix the errors
   * above" case distinctly from a genuine onSubmit failure.
   */
  errorToMessage: (error: unknown) => string;
  /** How long the submission is expected to take — see ActionButton's. */
  expectedDurationMs: number;
}

/**
 * Submit button for a <Form>. It has ActionButton's loading/success/failed
 * lifecycle and inline error message, derived from what a press returns and
 * from every submission of the enclosing Form, so a submission the app starts
 * by calling `submit` shows on the button too. Outside a Form it follows its presses
 * only.
 */
export function FormSubmitButton({
  label,
  onPress,
  errorToMessage,
  expectedDurationMs,
}: FormSubmitButtonProps): ReactNode {
  const { buttonState, error, handlePress, track } = usePressAsync(onPress);
  const subscribe = use(FormSubmissionContext)?.subscribe;
  const onSubmission = useEffectEvent((submission: Promise<void>) => {
    track(submission);
  });

  useEffect(
    () =>
      subscribe?.((submission) => {
        onSubmission(submission);
      }),
    [subscribe],
  );

  return (
    <View className="shrink">
      <Button
        text={label}
        expectedDurationMs={expectedDurationMs}
        state={buttonState}
        onPress={handlePress}
      />
      <CollapsibleErrorMessage error={error} errorToMessage={errorToMessage} />
    </View>
  );
}
