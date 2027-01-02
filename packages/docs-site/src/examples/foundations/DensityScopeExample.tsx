import { Button, DensityScope, InputText, View } from "alouette";
import type { ReactNode } from "react";

function CreateProject(): ReactNode {
  return (
    <View className="flex-row flex-wrap items-center gap-sm">
      <InputText aria-label="Project" placeholder="Project" />
      <Button text="Create" />
    </View>
  );
}

export function DensityScopeExample(): ReactNode {
  return (
    <View className="gap-m">
      <CreateProject />
      <DensityScope density="compact">
        <CreateProject />
      </DensityScope>
    </View>
  );
}
