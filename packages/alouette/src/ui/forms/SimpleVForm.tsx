import type { ReactNode } from "react";
import type { Control, FieldValues } from "react-hook-form";
import { twMerge } from "../../core/twMerge";
import { View } from "../primitives/View";
import { Form, type FormProps } from "./Form";
import { FormSubmitButton } from "./FormSubmitButton";

export interface SimpleVFormProps<
  TFieldValues extends FieldValues,
> extends Omit<FormProps<TFieldValues>, "render"> {
  /** Label of the submit button. */
  submitLabel: string;
  /**
   * Words the failure shown under the submit button. `error instanceof
   * FormValidationError` tells invalid fields from a rejected `onSubmit`.
   */
  submitErrorToMessage: (error: unknown) => string;
  /**
   * The order of magnitude, in ms, the submission is expected to take on a fast
   * network (`100`, `1_000`, `10_000`…), which paces the submit button's
   * spinner.
   */
  submitExpectedDurationMs: number;
  /** On the stack, merged over its `gap-l`. */
  className?: string;
  /**
   * Renders the fields, as the children of the stack: the submit button comes
   * after them on its own.
   */
  render: (params: {
    control: Control<TFieldValues>;
    submit: () => Promise<void>;
    requestSubmit: () => void;
  }) => ReactNode;
}

/**
 * Standardizes the common case: a Form laid out as a vertical stack with
 * a trailing FormSubmitButton.
 */
export function SimpleVForm<TFieldValues extends FieldValues>({
  submitLabel,
  submitErrorToMessage,
  submitExpectedDurationMs,
  className,
  render,
  ...formProps
}: SimpleVFormProps<TFieldValues>): ReactNode {
  return (
    <Form
      {...formProps}
      render={({ control, submit, requestSubmit, submission }) => (
        <View className={twMerge("gap-l", className)}>
          {render({ control, submit, requestSubmit })}
          <FormSubmitButton
            label={submitLabel}
            submission={submission}
            errorToMessage={submitErrorToMessage}
            expectedDurationMs={submitExpectedDurationMs}
            onPress={submit}
          />
        </View>
      )}
    />
  );
}
