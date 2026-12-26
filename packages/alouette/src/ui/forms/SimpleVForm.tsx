import type { ReactNode } from "react";
import type { Control, FieldValues } from "react-hook-form";
import { twMerge } from "../../core/twMerge";
import { View } from "../primitives/View";
import { Form, type FormProps } from "./Form";
import { FormSubmitButton } from "./FormSubmitButton";

export interface SimpleVFormProps<
  TFieldValues extends FieldValues,
> extends Omit<FormProps<TFieldValues>, "render"> {
  submitLabel: string;
  /** Forwarded to FormSubmitButton — see its errorToMessage doc. */
  submitErrorToMessage: (error: unknown) => string;
  /** Forwarded to FormSubmitButton as its expectedDurationMs. */
  submitExpectedDurationMs: number;
  /** On the stack, merged over its `gap-l`. */
  className?: string;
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
