import { Blockquote, Citation } from "alouette";
import type { ReactNode } from "react";

export function BlockquoteExample(): ReactNode {
  return (
    <Blockquote citation={<Citation>Project brief</Citation>}>
      The first version covers the sign-in, the projects and the invoices.
    </Blockquote>
  );
}
