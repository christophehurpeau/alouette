import { expect, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Box, Button, Story, Text, View } from "alouette";
import type { ReactNode } from "react";
import { useState } from "react";
import type { EditableFileProps, EditableFileSaveResult } from "./EditableFile";
import { EditableFile } from "./EditableFile";

type ThisStory = StoryObj<typeof EditableFile>;

const config =
  '{\n  "projects": {\n    "storefront": "/home/ada/storefront"\n  }\n}\n';
const edited = config.replace(
  'storefront"\n',
  'storefront",\n    "web": "/home/ada/web"\n',
);
const outside = '{\n  "projects": {}\n}\n';

const errorToMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

const save = (source: string): Promise<EditableFileSaveResult> =>
  Promise.resolve({ status: "saved", source, warnings: [] });

function ConfigFile(props: Partial<EditableFileProps>): ReactNode {
  return (
    <EditableFile
      language="json"
      aria-label="config.json"
      path="/home/ada/config.json"
      source={config}
      errorToMessage={errorToMessage}
      onSave={save}
      {...props}
    />
  );
}

export default {
  title: "alouette-editor/EditableFile",
  component: EditableFile,
  parameters: {
    componentSubtitle:
      "One file edited as text, with a save that can refuse, warn, or find that the file changed meanwhile.",
  },
} satisfies Meta<typeof EditableFile>;

export const EditableFilePreviewStory: ThisStory = {
  name: "EditableFile Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    "aria-label": "config.json",
    path: "/home/ada/config.json",
    language: "json",
    source: config,
    errorToMessage,
    onSave: save,
  },
  render: (args) => <EditableFile {...args} />,
};

export const EditableFileVariantsStory: ThisStory = {
  name: "EditableFile Variants",
  render: () => (
    <Story>
      <Story.Section title="Unchanged">
        <ConfigFile />
      </Story.Section>
      <Story.Section title="Opened on an unsaved edit">
        <ConfigFile initialValue={edited} />
      </Story.Section>
      <Story.Section title="Without a path, with line numbers">
        <ConfigFile lineNumbers path={undefined} />
      </Story.Section>
      <Story.Section title="Markdown">
        <EditableFile
          language="markdown"
          aria-label="template.md"
          path="template.md"
          source={"---\nname: Review\n---\n# Review\n\nSome **bold** text.\n"}
          errorToMessage={errorToMessage}
          onSave={save}
        />
      </Story.Section>
      <Story.Section title="Fill, with a header extra">
        <View className="h-[320px]">
          <ConfigFile
            fill
            lineNumbers
            initialValue={edited}
            headerExtra={<Text className="text-sm text-muted">2 changes</Text>}
          />
        </View>
      </Story.Section>
      <Story.Section title="Fill, with another view of the draft">
        <View className="h-[240px]">
          <ConfigFile
            fill
            initialValue={edited}
            renderView={(draft) => (
              <Text className="p-m text-sm">
                {`A view of the ${String(draft.length)} characters of the draft.`}
              </Text>
            )}
          />
        </View>
      </Story.Section>
      <Story.Section title="Narrow frame">
        <View className="w-[320px]">
          <ConfigFile
            initialValue={edited}
            path="/home/ada/projects/storefront/packages/web/config.json"
          />
        </View>
      </Story.Section>
    </Story>
  ),
};

const pressSave = async (canvasElement: HTMLElement): Promise<void> => {
  await userEvent.click(
    await within(canvasElement).findByRole("button", { name: "Save" }),
  );
};

const expectSaveDisabled = (canvasElement: HTMLElement): Promise<void> =>
  waitFor(async () => {
    await expect(
      within(canvasElement).getByRole("button", { name: "Save" }),
    ).toHaveAttribute("aria-disabled", "true");
  });

/** the icon the button shows for a moment once the save has ended */
const expectSaveIcon = (
  canvasElement: HTMLElement,
  expected: "danger" | "success" | null,
): Promise<void> =>
  waitFor(async () => {
    const button = within(canvasElement).getByRole("button", { name: "Save" });
    const accents = [...button.querySelectorAll<HTMLElement>("[data-theme]")]
      .map((element) => element.dataset.theme?.split("_")[1])
      .filter((accent) => accent === "danger" || accent === "success");
    await expect(accents).toEqual(expected === null ? [] : [expected]);
  });

export const EditableFileRefusedStory: ThisStory = {
  name: "EditableFile Refused",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Refused">
        <ConfigFile
          initialValue={edited}
          onSave={() =>
            Promise.resolve({
              status: "invalid",
              error: 'projects["web"] is not a directory',
            })
          }
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    await pressSave(canvasElement);
    await expect(
      await within(canvasElement).findByText(
        'projects["web"] is not a directory',
      ),
    ).toBeVisible();
    await expectSaveIcon(canvasElement, "danger");
  },
};

export const EditableFileFailedStory: ThisStory = {
  name: "EditableFile Failed Then Edited",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Failed, then edited">
        <ConfigFile
          initialValue={edited}
          onSave={() => Promise.reject(new Error("The server is unreachable"))}
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await pressSave(canvasElement);
    await expect(
      await canvas.findByText("The server is unreachable"),
    ).toBeVisible();
    await expectSaveIcon(canvasElement, "danger");

    // typing drops the error, and Save is available at once
    const content = canvasElement.querySelector(".cm-content");
    if (content === null) throw new Error("no editor content");
    await userEvent.click(content);
    await userEvent.keyboard(" ");
    await waitFor(async () => {
      await expect(canvas.queryByText("The server is unreachable")).toBeNull();
    });
    await expectSaveIcon(canvasElement, null);
    await expect(
      canvas.getByRole("button", { name: "Save" }),
    ).not.toHaveAttribute("aria-disabled", "true");
  },
};

export const EditableFileWarningsStory: ThisStory = {
  name: "EditableFile Saved With Warnings",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Saved with warnings">
        <ConfigFile
          initialValue={edited}
          onSave={(source) =>
            Promise.resolve({
              status: "saved",
              source,
              warnings: ["web: /home/ada/web does not exist"],
            })
          }
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    await pressSave(canvasElement);
    await expect(
      await within(canvasElement).findByText(
        "web: /home/ada/web does not exist",
      ),
    ).toBeVisible();
    await expectSaveDisabled(canvasElement);
    // the caller's `source` is still the one before the save: the edit stays
    await expect(canvasElement.querySelector(".cm-content")).toHaveTextContent(
      '"web": "/home/ada/web"',
    );
    await expectSaveIcon(canvasElement, "success");
  },
};

export const EditableFileConflictStory: ThisStory = {
  name: "EditableFile Conflict",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Conflict">
        <ConfigFile
          initialValue={edited}
          onSave={() =>
            Promise.resolve({ status: "conflict", source: outside })
          }
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    await pressSave(canvasElement);
    const canvas = within(canvasElement);
    await expect(
      await canvas.findByRole("button", { name: "Keep editing" }),
    ).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Reload" })).toBeVisible();
    await expectSaveDisabled(canvasElement);
    await expectSaveIcon(canvasElement, null);
  },
};

/** Unsaved edits, then the file read again with what someone else wrote on disk. */
function RefetchedCase(): ReactNode {
  const [source, setSource] = useState(config);
  return (
    <Box className="surface surface-sm gap-xs">
      <Button
        text="Change it on disk"
        onPress={() => {
          setSource(outside);
        }}
      />
      <ConfigFile source={source} initialValue={edited} />
    </Box>
  );
}

export const EditableFileRefetchedStory: ThisStory = {
  name: "EditableFile Refetched While Editing",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Refetched while editing">
        <RefetchedCase />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      await canvas.findByRole("button", { name: "Change it on disk" }),
    );
    await expect(
      await canvas.findByText("The file changed on disk since it was opened."),
    ).toBeVisible();
    await expectSaveDisabled(canvasElement);
  },
};

/**
 * The save's own write read back before the save answers, as a host that sets
 * its cache from the answer and then refreshes other reads does.
 */
function ReadBackDuringSaveCase(): ReactNode {
  const [source, setSource] = useState(config);
  const [answer, setAnswer] = useState<(() => void) | null>(null);
  return (
    <Box className="surface surface-sm gap-xs">
      <Button
        text="Answer the save"
        onPress={() => {
          answer?.();
        }}
      />
      <ConfigFile
        source={source}
        initialValue={edited}
        onSave={(saved) => {
          setSource(saved);
          return new Promise((resolve) => {
            setAnswer(() => () => {
              resolve({ status: "saved", source: saved, warnings: [] });
            });
          });
        }}
      />
    </Box>
  );
}

export const EditableFileReadBackStory: ThisStory = {
  name: "EditableFile Read Back During Its Save",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Read back during its save">
        <ReadBackDuringSaveCase />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await pressSave(canvasElement);
    await expectSaveDisabled(canvasElement);
    await expect(
      canvas.queryByText("The file changed on disk since it was opened."),
    ).toBeNull();
    await userEvent.click(
      canvas.getByRole("button", { name: "Answer the save" }),
    );
    await expect(await canvas.findByText("Saved.")).toBeVisible();
  },
};
