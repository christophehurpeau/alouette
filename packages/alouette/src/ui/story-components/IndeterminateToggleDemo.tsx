import type { ReactNode } from "react";
import { useState } from "react";
import { Button } from "../actions/Button";
import { Box } from "../containers/Box";
import { View } from "../primitives/View";

export interface IndeterminateToggleDemoProps {
  boxClassName: string;
  render: (loading: boolean) => ReactNode;
}

export function IndeterminateToggleDemo({
  boxClassName,
  render,
}: IndeterminateToggleDemoProps): ReactNode {
  const [loading, setLoading] = useState(false);
  return (
    <View className="flex-row items-center gap-sm">
      <Box className={boxClassName}>{render(loading)}</Box>
      <Button
        accent={loading ? "danger" : "success"}
        text={loading ? "Stop" : "Start"}
        onPress={() => {
          setLoading((prev) => !prev);
        }}
      />
    </View>
  );
}
