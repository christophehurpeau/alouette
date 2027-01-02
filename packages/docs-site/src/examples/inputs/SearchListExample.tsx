import { SearchList, Text, View } from "alouette";
import { type ReactNode, useState } from "react";

export function SearchListExample(): ReactNode {
  const [project, setProject] = useState("Website");
  return (
    <View className="w-full max-w-[420px] gap-xs">
      <Text>Open project: {project}</Text>
      <SearchList
        aria-label="Search a project"
        placeholder="Search a project"
        emptyLabel="No project"
        options={[
          { label: "Billing", value: "billing" },
          { label: "Documentation", value: "documentation" },
          { label: "Mobile app", value: "mobile-app" },
          { label: "Website", value: "website" },
        ]}
        onSelect={({ label }) => {
          setProject(label);
        }}
      />
    </View>
  );
}
