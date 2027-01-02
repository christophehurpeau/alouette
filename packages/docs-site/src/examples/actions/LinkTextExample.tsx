import { LinkText, Paragraph } from "alouette";
import type { ReactNode } from "react";

export function LinkTextExample(): ReactNode {
  return (
    <Paragraph>
      Change your email in the{" "}
      <LinkText href="#account-settings" text="account settings" />.
    </Paragraph>
  );
}
