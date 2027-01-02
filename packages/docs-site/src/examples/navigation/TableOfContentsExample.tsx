import {
  Paragraph,
  SectionTitle,
  TableOfContents,
  TableOfContentsItem,
  View,
} from "alouette";
import type { ReactNode } from "react";

export function TableOfContentsExample(): ReactNode {
  return (
    <View className="flex-row items-start gap-xl">
      <TableOfContents
        className="w-[220px] web:sticky web:top-[88px]"
        scrollOffset={80}
      >
        <TableOfContentsItem value="install" label="Install">
          <TableOfContentsItem value="fonts" label="Fonts" />
        </TableOfContentsItem>
        <TableOfContentsItem value="usage" label="Usage" />
      </TableOfContents>
      <View className="shrink grow basis-0 gap-m">
        <SectionTitle id="install">Install</SectionTitle>
        <Paragraph>Add the package to the app.</Paragraph>
        <SectionTitle id="fonts" level={3}>
          Fonts
        </SectionTitle>
        <Paragraph>Load them before the first render.</Paragraph>
        <SectionTitle id="usage">Usage</SectionTitle>
        <Paragraph>Wrap the app in the provider.</Paragraph>
      </View>
    </View>
  );
}
