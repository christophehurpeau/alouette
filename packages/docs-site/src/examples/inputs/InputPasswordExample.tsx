import { InputPassword } from "alouette";
import { type ReactNode, useState } from "react";

export function InputPasswordExample(): ReactNode {
  const [password, setPassword] = useState("");
  return (
    <InputPassword
      aria-label="Password"
      placeholder="Password"
      value={password}
      onChangeText={setPassword}
    />
  );
}
