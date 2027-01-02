import {
  FormEditableSection,
  FormField,
  FormValidationError,
  Paragraph,
  TextArea,
} from "alouette";
import { type ReactNode, useState } from "react";

interface ProjectValues {
  description: string;
}

export function FormEditableSectionExample(): ReactNode {
  const [description, setDescription] = useState(
    "The public pages and the documentation. Released every two weeks.",
  );
  return (
    <FormEditableSection<ProjectValues>
      className="surface"
      title="Description"
      editAriaLabel="Edit the description"
      cancelLabel="Cancel"
      submitLabel="Save"
      submitExpectedDurationMs={1000}
      submitErrorToMessage={(error) =>
        error instanceof FormValidationError
          ? "Check the field above."
          : "The project could not be saved."
      }
      defaultValues={{ description }}
      render={({ control }) => (
        <FormField
          control={control}
          name="description"
          label="Description"
          required="Enter a description."
          render={({ field, labelId, describedBy, invalid, required }) => (
            <TextArea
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
      onSubmit={(values) => {
        setDescription(values.description);
      }}
    >
      <Paragraph>{description}</Paragraph>
    </FormEditableSection>
  );
}
