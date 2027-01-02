import {
  FormField,
  FormValidationError,
  InputText,
  SimpleVForm,
} from "alouette";
import type { ReactNode } from "react";

interface ProjectValues {
  name: string;
}

/** Stands for the request to an API, called with the values of the form. */
async function createProject(): Promise<void> {
  await new Promise((resolve) => {
    setTimeout(resolve, 1000);
  });
}

export function SimpleVFormExample(): ReactNode {
  return (
    <SimpleVForm<ProjectValues>
      className="w-full max-w-[400px]"
      defaultValues={{ name: "" }}
      submitLabel="Create"
      submitExpectedDurationMs={1000}
      submitErrorToMessage={(error) =>
        error instanceof FormValidationError
          ? "Check the field above."
          : "The project could not be created."
      }
      render={({ control }) => (
        <FormField
          control={control}
          name="name"
          label="Project name"
          required="Enter a name."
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
            />
          )}
        />
      )}
      onSubmit={createProject}
    />
  );
}
