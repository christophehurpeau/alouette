import { Form, FormField, InputText, View } from "alouette";
import type { ReactNode } from "react";

interface AccountValues {
  email: string;
}

export function FormFieldExample(): ReactNode {
  return (
    <Form<AccountValues>
      defaultValues={{ email: "" }}
      render={({ control }) => (
        <View className="w-full max-w-[400px]">
          <FormField
            control={control}
            name="email"
            label="Email"
            required="Enter an email."
            validate={(email) =>
              email.includes("@") ? undefined : "Enter a valid email."
            }
            render={({ field, labelId, describedBy, invalid, required }) => (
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
        </View>
      )}
      onSubmit={() => {}}
    />
  );
}
