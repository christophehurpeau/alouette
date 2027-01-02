import { Code, Paragraph } from "alouette";
import type { ReactNode } from "react";

export function CodeExample(): ReactNode {
  return (
    <Paragraph>
      Run <Code>pnpm install</Code> before <Code>pnpm build</Code>.
    </Paragraph>
  );
}
