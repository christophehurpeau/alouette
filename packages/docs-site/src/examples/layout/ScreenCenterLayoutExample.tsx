import {
  BrandLogo,
  Button,
  ScreenCenterLayout,
  ScreenScrollView,
  Text,
  View,
} from "alouette";
import { NotebookRegularIcon } from "alouette-icons/phosphor-icons/Notebook";
import type { ReactNode } from "react";

export function ScreenCenterLayoutExample(): ReactNode {
  return (
    <ScreenScrollView contentContainerClassName="p-m">
      <ScreenCenterLayout
        header={<BrandLogo icon={<NotebookRegularIcon />} />}
        content={
          <View className="items-center gap-m">
            <Text className="font-heading-bold text-xl">
              Sign in to Notebook
            </Text>
            <Button text="Continue" />
          </View>
        }
        footer={<Text className="text-sm text-muted">Version 2.4.0</Text>}
      />
    </ScreenScrollView>
  );
}
