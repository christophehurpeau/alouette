import { FormItem, InputText, View } from "alouette";
import { type ComponentRef, type ReactNode, useRef, useState } from "react";

export function FormItemExample(): ReactNode {
  const inputRef = useRef<ComponentRef<typeof InputText>>(null);
  const [slug, setSlug] = useState("my project");
  return (
    <View className="w-full max-w-[400px]">
      <FormItem
        label="Project slug"
        details="Used in the address of the project."
        error={slug.includes(" ") ? "A slug has no space." : undefined}
        render={({ labelId, describedBy, invalid, required }) => (
          <InputText
            ref={inputRef}
            value={slug}
            aria-labelledby={labelId}
            aria-describedby={describedBy}
            aria-required={required}
            invalid={invalid}
            onChangeText={setSlug}
          />
        )}
        onLabelPress={() => inputRef.current?.focus()}
      />
    </View>
  );
}
