import { Paragraph, Tab, Tabs, View } from "alouette";
import { type ReactNode, useState } from "react";

export function TabsExample(): ReactNode {
  const [view, setView] = useState("summary");
  return (
    <View className="gap-m self-stretch">
      <Tabs aria-label="Project" value={view} onValueChange={setView}>
        <Tab
          id="tab-summary"
          aria-controls="project-panel"
          value="summary"
          label="Summary"
        />
        <Tab
          id="tab-activity"
          aria-controls="project-panel"
          value="activity"
          label="Activity"
        />
      </Tabs>
      <View role="tabpanel" id="project-panel" aria-labelledby={`tab-${view}`}>
        <Paragraph>
          {view === "summary"
            ? "Three members, two open requests."
            : "Ada changed the description on 12 December."}
        </Paragraph>
      </View>
    </View>
  );
}
