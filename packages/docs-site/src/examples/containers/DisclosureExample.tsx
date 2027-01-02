import { Disclosure, Paragraph } from "alouette";
import type { ReactNode } from "react";

export function DisclosureExample(): ReactNode {
  return (
    <Disclosure label="What is removed">
      <Paragraph>The project, its files and its access rights.</Paragraph>
    </Disclosure>
  );
}
