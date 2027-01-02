import {
  Form,
  FormField,
  FormSubmitButton,
  FormValidationError,
  InputText,
  View,
} from "alouette";
import type { ReactNode } from "react";

interface ContactValues {
  firstName: string;
  lastName: string;
}

/** Stands for the request to an API, called with the values of the form. */
async function saveContact(): Promise<void> {
  await new Promise((resolve) => {
    setTimeout(resolve, 1000);
  });
}

export function FormExample(): ReactNode {
  return (
    <Form<ContactValues>
      defaultValues={{ firstName: "", lastName: "" }}
      render={({ control, submit, submission }) => (
        <View className="gap-l self-stretch">
          <View className="gap-l md:flex-row md:gap-m">
            <View className="md:shrink md:grow md:basis-0">
              <FormField
                control={control}
                name="firstName"
                label="First name"
                required="Enter a first name."
                render={({
                  field,
                  labelId,
                  describedBy,
                  invalid,
                  required,
                }) => (
                  <InputText
                    ref={field.ref}
                    value={field.value}
                    aria-labelledby={labelId}
                    aria-describedby={describedBy}
                    aria-required={required}
                    invalid={invalid}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                  />
                )}
              />
            </View>
            <View className="md:shrink md:grow md:basis-0">
              <FormField
                control={control}
                name="lastName"
                label="Last name"
                render={({
                  field,
                  labelId,
                  describedBy,
                  invalid,
                  required,
                }) => (
                  <InputText
                    ref={field.ref}
                    value={field.value}
                    aria-labelledby={labelId}
                    aria-describedby={describedBy}
                    aria-required={required}
                    invalid={invalid}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                  />
                )}
              />
            </View>
          </View>
          <FormSubmitButton
            label="Save"
            expectedDurationMs={1000}
            errorToMessage={(error) =>
              error instanceof FormValidationError
                ? "Check the fields above."
                : "The contact could not be saved."
            }
            submission={submission}
            onPress={submit}
          />
        </View>
      )}
      onSubmit={saveContact}
    />
  );
}
