import {
  AppHeader,
  AppHeaderBrand,
  Box,
  ScreenFlatList,
  SectionTitle,
  Text,
  View,
} from "alouette";
import type { ReactNode } from "react";

interface Contact {
  id: string;
  name: string;
}

function RowSeparator(): ReactNode {
  return <View className="h-xxs" />;
}

export function ScreenFlatListExample(): ReactNode {
  return (
    <ScreenFlatList<Contact>
      header={<AppHeader brand={<AppHeaderBrand title="Notebook" />} />}
      data={Array.from({ length: 100 }, (_, index) => ({
        id: String(index),
        name: `Contact ${index + 1}`,
      }))}
      ListHeaderComponentClassName="page-container pt-m pb-xs"
      ListHeaderComponent={<SectionTitle>Contacts</SectionTitle>}
      ItemSeparatorComponent={RowSeparator}
      keyExtractor={(contact) => contact.id}
      renderItem={({ item }) => (
        <View className="page-container">
          <Box className="surface surface-xs">
            <Text>{item.name}</Text>
          </Box>
        </View>
      )}
    />
  );
}
