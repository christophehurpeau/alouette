import {
  FormEditableItem,
  FormField,
  FormValidationError,
  InputText,
  Text,
  View,
} from "alouette";
import { type ReactNode, useState } from "react";

interface ProjectValues {
  name: string;
}

export function FormEditableItemExample(): ReactNode {
  const [name, setName] = useState("Website");
  return (
    <View className="self-stretch">
      <FormEditableItem<ProjectValues>
        label="Project name"
        summary={<Text>{name}</Text>}
        editAriaLabel="Edit the project name"
        cancelLabel="Cancel"
        submitLabel="Save"
        submitExpectedDurationMs={1000}
        submitErrorToMessage={(error) =>
          error instanceof FormValidationError
            ? "Check the field above."
            : "The project could not be saved."
        }
        defaultValues={{ name }}
        render={({ control }) => (
          <FormField
            control={control}
            name="name"
            label="Name"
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
        onSubmit={(values) => {
          setName(values.name);
        }}
      />
    </View>
  );
}
