import { CodeBlock } from "alouette";
import type { ReactNode } from "react";

export function CodeBlockExample(): ReactNode {
  return <CodeBlock title="Terminal">{"pnpm install\npnpm build"}</CodeBlock>;
}
