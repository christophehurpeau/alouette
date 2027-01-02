import { Kbd, Paragraph } from "alouette";
import type { ReactNode } from "react";

export function KbdExample(): ReactNode {
  return (
    <Paragraph>
      Press <Kbd keys={["Mod", "K"]} /> to search and <Kbd>Esc</Kbd> to close.
    </Paragraph>
  );
}
