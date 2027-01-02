import { Box, ScreenSectionList, Text, View } from "alouette";
import type { ReactNode } from "react";

interface Contact {
  id: string;
  name: string;
}

interface ContactSection {
  title: string;
  data: Contact[];
}

export function ScreenSectionListExample(): ReactNode {
  return (
    <ScreenSectionList<Contact, ContactSection>
      sections={[
        {
          title: "Design",
          data: [
            { id: "1", name: "Ada Lovelace" },
            { id: "2", name: "Alan Turing" },
            { id: "3", name: "Annie Easley" },
          ],
        },
        {
          title: "Support",
          data: [
            { id: "4", name: "Grace Hopper" },
            { id: "5", name: "Joan Clarke" },
            { id: "6", name: "Katherine Johnson" },
          ],
        },
        {
          title: "Sales",
          data: [
            { id: "7", name: "Margaret Hamilton" },
            { id: "8", name: "Mary Jackson" },
          ],
        },
      ]}
      contentContainerClassName="px-m pb-m gap-xxs"
      keyExtractor={(contact) => contact.id}
      renderSectionHeader={({ section }) => (
        <View className="bg-screen py-xs">
          <Text className="font-body-bold text-sm text-muted">
            {section.title}
          </Text>
        </View>
      )}
      renderItem={({ item }) => (
        <Box className="surface surface-xs">
          <Text>{item.name}</Text>
        </Box>
      )}
    />
  );
}
