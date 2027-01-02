import { AccentScope, Icon, View } from "alouette";
import { HeartRegularIcon } from "alouette-icons/phosphor-icons/Heart";
import type { ReactNode } from "react";

export function IconExample(): ReactNode {
  return (
    <View className="flex-row items-center gap-m">
      <Icon icon={<HeartRegularIcon />} />
      <Icon icon={<HeartRegularIcon />} className="text-muted" />
      <AccentScope accent="danger">
        <Icon icon={<HeartRegularIcon />} size={32} className="text-accent" />
      </AccentScope>
    </View>
  );
}
