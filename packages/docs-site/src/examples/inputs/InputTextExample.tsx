import { InputText } from "alouette";
import { type ReactNode, useState } from "react";

export function InputTextExample(): ReactNode {
  const [email, setEmail] = useState("");
  return (
    <InputText
      aria-label="Email"
      mode="email"
      placeholder="you@example.com"
      value={email}
      onChangeText={setEmail}
    />
  );
}
