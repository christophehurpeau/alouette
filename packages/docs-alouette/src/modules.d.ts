declare module "*.md" {
  import type { MDXProps } from "mdx/types";
  import type { ReactNode } from "react";

  export default function MarkdownContent(props: MDXProps): ReactNode;
}

declare module "virtual:alouette-props/*" {
  import type { ComponentDoc } from "./components/PropsTable.tsx";

  const components: ComponentDoc[];
  export default components;
}
