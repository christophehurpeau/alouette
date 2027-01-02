import type { ReactNode } from "react";
import { ActionButton } from "../actions/ActionButton";
import { Button } from "../actions/Button";
import { CollapsibleErrorMessage } from "../actions/CollapsibleErrorMessage";
import { View } from "../primitives/View";
import type { FormSubmission } from "./Form";

export interface FormSubmitButtonProps {
  label: string;
  /** Called on a press. Normally the Form's `submit`. */
  onPress: () => unknown;
  /**
   * The Form's `submission`, from its `render`. The button then shows every
   * submission of the form: its own press, and one the app starts from another
   * gesture (a key in a field, a menu item). Without it, the button shows only
   * what its own press returns.
   */
  submission?: FormSubmission;
  /**
   * Maps a submit failure to displayed text. Required rather than defaulted,
   * since a library-provided default could only ever be a hardcoded English
   * string, not translatable. Check `error instanceof FormValidationError` to
   * render a "fix the errors above" case distinctly from a genuine onSubmit
   * failure.
   */
  errorToMessage: (error: unknown) => string;
  /**
   * The order of magnitude, in ms, the submission is expected to take on a fast
   * network (`100`, `1_000`, `10_000`…), which paces the spinner.
   */
  expectedDurationMs: number;
}

/**
 * Submit button for a <Form>, with ActionButton's loading/success/failed
 * lifecycle and inline error message rather than a plain boolean
 * isSubmitting. The form follows its own submissions, so given its
 * `submission` the button only renders it.
 */
export function FormSubmitButton({
  label,
  onPress,
  submission,
  errorToMessage,
  expectedDurationMs,
}: FormSubmitButtonProps): ReactNode {
  if (submission === undefined) {
    return (
      <ActionButton
        text={label}
        errorToMessage={errorToMessage}
        expectedDurationMs={expectedDurationMs}
        onPress={onPress}
      />
    );
  }

  return (
    <View className="shrink">
      <Button
        text={label}
        expectedDurationMs={expectedDurationMs}
        state={submission.state}
        onPress={onPress}
      />
      <CollapsibleErrorMessage
        error={submission.error}
        errorToMessage={errorToMessage}
      />
    </View>
  );
}
