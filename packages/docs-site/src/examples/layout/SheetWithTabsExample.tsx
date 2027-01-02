import { SheetTab, SheetWithTabs, Text, View } from "alouette";
import {
  FilesDuotoneIcon,
  FilesRegularIcon,
} from "alouette-icons/phosphor-icons/Files";
import {
  NoteDuotoneIcon,
  NoteRegularIcon,
} from "alouette-icons/phosphor-icons/Note";
import { type ReactNode, useState } from "react";

export function SheetWithTabsExample(): ReactNode {
  const [panel, setPanel] = useState<string | null>("files");

  return (
    <View className="h-[320px] flex-row bg-lowered">
      <View className="my-xs ml-xs min-w-0 flex-1 rounded-sm bg-screen p-m shadow-s">
        <Text className="font-heading-bold text-xl">Project</Text>
      </View>
      <SheetWithTabs
        aria-label="Panels"
        value={panel}
        onValueChange={setPanel}
        className="max-w-[320px]"
        tabs={
          <>
            <SheetTab
              value="files"
              label="Files"
              icon={<FilesRegularIcon />}
              activeIcon={<FilesDuotoneIcon />}
            />
            <SheetTab
              value="notes"
              label="Notes"
              icon={<NoteRegularIcon />}
              activeIcon={<NoteDuotoneIcon />}
            />
          </>
        }
      >
        <Text className="p-m">
          {panel === "notes" ? "Approved" : "plan.pdf"}
        </Text>
      </SheetWithTabs>
    </View>
  );
}
