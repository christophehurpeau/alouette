import { Avatar, View } from "alouette";
import { UserRegularIcon } from "alouette-icons/phosphor-icons/User";
import type { ReactNode } from "react";

export function AvatarExample(): ReactNode {
  return (
    <View className="flex-row items-center gap-sm">
      <Avatar name="Ada Lovelace" />
      <Avatar name="Guest" icon={<UserRegularIcon />} />
      <Avatar shape="square" name="Design team" />
    </View>
  );
}
