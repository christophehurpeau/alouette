import { Button, NavBar, NavBarItem, PeekRail, Text, View } from "alouette";
import { type ReactNode, useState } from "react";

export function PeekRailExample(): ReactNode {
  const [collapsed, setCollapsed] = useState(true);

  return (
    <View className="h-[240px] flex-row">
      <PeekRail
        collapsed={collapsed}
        aria-label="Conversations"
        className="w-[220px] p-xs"
      >
        <NavBar
          orientation="vertical"
          className="w-full"
          aria-label="Conversations"
          defaultValue="/ada"
        >
          <NavBarItem href="/ada" label="Ada Lovelace" />
          <NavBarItem href="/grace" label="Grace Hopper" />
        </NavBar>
      </PeekRail>
      <View className="min-w-0 flex-1 items-start gap-sm p-m">
        <Text className="font-heading-bold text-xl">Ada Lovelace</Text>
        <Button
          size="sm"
          text={collapsed ? "Keep the list open" : "Fold the list"}
          onPress={() => {
            setCollapsed(!collapsed);
          }}
        />
      </View>
    </View>
  );
}
