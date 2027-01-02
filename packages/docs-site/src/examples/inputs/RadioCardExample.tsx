import { RadioCard, RadioCardGroup } from "alouette";
import { GlobeRegularIcon } from "alouette-icons/phosphor-icons/Globe";
import { LockRegularIcon } from "alouette-icons/phosphor-icons/Lock";
import type { ReactNode } from "react";

export function RadioCardExample(): ReactNode {
  return (
    <RadioCardGroup aria-label="Visibility" defaultValue="private">
      <RadioCard
        value="public"
        icon={<GlobeRegularIcon />}
        label="Public"
        description="Anyone with the link"
      />
      <RadioCard
        value="private"
        icon={<LockRegularIcon />}
        label="Private"
        description="Only the people you invite"
      />
    </RadioCardGroup>
  );
}
