import { ExternalLinkText, Paragraph } from "alouette";
import type { ReactNode } from "react";

export function ExternalLinkTextExample(): ReactNode {
  return (
    <Paragraph>
      Read the{" "}
      <ExternalLinkText
        href="https://docs.expo.dev"
        text="Expo documentation"
      />{" "}
      before you upgrade.
    </Paragraph>
  );
}
