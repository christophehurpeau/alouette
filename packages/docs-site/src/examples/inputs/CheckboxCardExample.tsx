import { CheckboxCard, CheckboxCardGroup } from "alouette";
import { ChatTextRegularIcon } from "alouette-icons/phosphor-icons/ChatText";
import { EnvelopeRegularIcon } from "alouette-icons/phosphor-icons/Envelope";
import type { ReactNode } from "react";

export function CheckboxCardExample(): ReactNode {
  return (
    <CheckboxCardGroup aria-label="Notifications" defaultValues={["email"]}>
      <CheckboxCard
        value="email"
        icon={<EnvelopeRegularIcon />}
        label="Email"
        description="A summary every morning"
      />
      <CheckboxCard
        value="sms"
        icon={<ChatTextRegularIcon />}
        label="SMS"
        description="Urgent alerts only"
      />
    </CheckboxCardGroup>
  );
}
