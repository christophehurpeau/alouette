import { AlouetteProvider, InternalLinkButton, Text, View } from "alouette";
import { themeVariables } from "alouette/defaultThemeVariables";
import type { ReactNode } from "react";
import { ColorModeScope } from "./colorMode.tsx";
import { hrefOf } from "./hrefOf.ts";

export function NotFoundLayout(): ReactNode {
  return (
    <AlouetteProvider themeVariables={themeVariables}>
      <ColorModeScope>
        <View role="main" className="h-dvh flex-center gap-m bg-screen p-m">
          <Text
            role="heading"
            aria-level={1}
            className="text-center font-heading-extrabold text-3xl"
          >
            This page does not exist
          </Text>
          <InternalLinkButton href={hrefOf("/")} text="Getting started" />
        </View>
      </ColorModeScope>
    </AlouetteProvider>
  );
}
