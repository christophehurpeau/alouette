import {
  Form,
  FormField,
  FormSubmitButton,
  FormValidationError,
  InputText,
  View,
} from "alouette";
import type { ReactNode } from "react";

interface RedeemValues {
  code: string;
}

/** Stands for the request to an API, called with the values of the form. */
async function redeem(): Promise<void> {
  await new Promise((resolve) => {
    setTimeout(resolve, 1000);
  });
}

export function FormSubmitButtonExample(): ReactNode {
  return (
    <Form<RedeemValues>
      defaultValues={{ code: "" }}
      render={({ control, submit, requestSubmit, submission }) => (
        <View className="w-full max-w-[400px] gap-l">
          <FormField
            control={control}
            name="code"
            label="Code"
            required="Enter the code."
            render={({ field, labelId, describedBy, invalid, required }) => (
              <InputText
                ref={field.ref}
                value={field.value}
                aria-labelledby={labelId}
                aria-describedby={describedBy}
                aria-required={required}
                invalid={invalid}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                onSubmitEditing={requestSubmit}
              />
            )}
          />
          <FormSubmitButton
            label="Redeem"
            expectedDurationMs={1000}
            errorToMessage={(error) =>
              error instanceof FormValidationError
                ? "Check the field above."
                : "The code could not be redeemed."
            }
            submission={submission}
            onPress={submit}
          />
        </View>
      )}
      onSubmit={redeem}
    />
  );
}
