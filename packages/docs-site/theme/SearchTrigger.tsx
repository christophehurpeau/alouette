import { Icon, Kbd, PressableBox, Text, View } from "alouette";
import { MagnifyingGlassRegularIcon } from "alouette-icons/phosphor-icons/MagnifyingGlass";
import type { ReactNode } from "react";

export interface SearchTriggerProps {
  onPress: () => void;
}

/** Opens the search panel, laid out as the rows of the navigation under it. */
export function SearchTrigger({ onPress }: SearchTriggerProps): ReactNode {
  return (
    <PressableBox
      accent="neutral"
      aria-label="Search"
      className="min-h-control-md flex-row items-center gap-xs rounded-full px-m"
      onPress={onPress}
    >
      <Icon icon={<MagnifyingGlassRegularIcon />} size={20} />
      <Text className="flex-1 text-base text-on-tonal">Search</Text>
      <View aria-hidden>
        <Kbd keys={["Mod", "K"]} />
      </View>
    </PressableBox>
  );
}
