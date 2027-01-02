import { Form, FormField, FormFieldArray, InputText, View } from "alouette";
import type { ReactNode } from "react";

interface TeamValues {
  members: { email: string }[];
}

export function FormFieldArrayExample(): ReactNode {
  return (
    <Form<TeamValues>
      defaultValues={{ members: [{ email: "ada@example.com" }] }}
      render={({ control }) => (
        <View className="w-full max-w-[400px]">
          <FormFieldArray
            control={control}
            name="members"
            label="Members"
            emptyValue={{ email: "" }}
            minSize={1}
            addLabel="Add member"
            render={({ name, label }) => (
              <FormField
                control={control}
                name={`${name}.email`}
                label={label}
                required="Enter an email."
                render={({
                  field,
                  labelId,
                  describedBy,
                  invalid,
                  required,
                }) => (
                  <InputText
                    ref={field.ref}
                    mode="email"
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
          />
        </View>
      )}
      onSubmit={() => {}}
    />
  );
}
