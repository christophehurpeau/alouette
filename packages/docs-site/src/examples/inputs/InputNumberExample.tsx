import { InputNumber } from "alouette";
import { type ReactNode, useState } from "react";

export function InputNumberExample(): ReactNode {
  const [quantity, setQuantity] = useState<number | null>(1);
  return (
    <InputNumber
      aria-label="Quantity"
      min={1}
      max={20}
      value={quantity}
      onValueChange={setQuantity}
    />
  );
}
