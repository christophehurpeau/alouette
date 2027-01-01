import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Box, Button, Story, Text, View } from "alouette";
import type { ReactNode } from "react";
import { useState } from "react";
import type { EditableFileProps, EditableFileSaveResult } from "./EditableFile";
import { EditableFile } from "./EditableFile";
import { EditableFileNotice } from "./EditableFileNotice";
import type { EditableFileOutcome } from "./editableFileState";
import { modShortcut } from "./storyShortcut";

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
      expectedSaveDurationMs={100}
      onSave={save}
      {...props}
    />
  );
}

function Notice({ outcome }: { outcome: EditableFileOutcome }): ReactNode {
  return (
    <EditableFileNotice
      outcome={outcome}
      labels={{
        save: "Save",
        revert: "Revert",
        saved: "Saved.",
        savedWithWarnings: "Saved, with warnings:",
        conflict: "The file changed since it was opened.",
        conflictDiff:
          "Lines marked − are what it holds now, lines marked + are yours.",
        conflictDetails:
          "Keep your edits, and the next save replaces it, or discard them to open what it holds now.",
        discardEdits: "Discard my edits",
        keepEdits: "Keep my edits",
      }}
      onDiscardEdits={fn()}
      onKeepEdits={fn()}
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
    expectedSaveDurationMs: 100,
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
          expectedSaveDurationMs={100}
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
      <Story.Section title="Notice: refused">
        <Notice
          outcome={{
            kind: "failed",
            message: 'projects["web"] is not a directory',
          }}
        />
      </Story.Section>
      <Story.Section title="Notice: saved with warnings">
        <Notice
          outcome={{
            kind: "saved",
            warnings: [
              "web: /home/ada/web does not exist",
              "storefront: no package.json",
            ],
          }}
        />
      </Story.Section>
      <Story.Section title="Notice: conflict">
        <Notice outcome={{ kind: "conflict", source: outside }} />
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

const editorOf = (
  canvasElement: HTMLElement,
  name = "config.json",
): HTMLElement => within(canvasElement).getByRole("textbox", { name });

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

const removedLinesOf = (
  canvasElement: HTMLElement,
  name?: string,
): (string | null)[] =>
  [...editorOf(canvasElement, name).querySelectorAll(".cm-deletedLine")].map(
    (line) => line.textContent,
  );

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
    await userEvent.click(editorOf(canvasElement));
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
    await expect(editorOf(canvasElement)).toHaveTextContent(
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
      await canvas.findByRole("button", { name: "Keep my edits" }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Discard my edits" }),
    ).toBeVisible();
    await expectSaveDisabled(canvasElement);
    await expectSaveIcon(canvasElement, null);
    // the editor shows what the file holds now beside the draft
    await expect(removedLinesOf(canvasElement)).toEqual(['  "projects": {}']);
  },
};

const template =
  "# Review\n\nCheck the **tests** first, then the names.\n\n- [ ] Tests\n- [ ] Names\n";

export const EditableFileFillConflictStory: ThisStory = {
  name: "EditableFile Conflict In Another View",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Conflict in another view">
        <View className="h-[480px]">
          <EditableFile
            fill
            lineNumbers
            language="markdown"
            aria-label="template.md"
            path="template.md"
            source={template}
            initialValue={template.replace("the names", "the wording")}
            errorToMessage={errorToMessage}
            expectedSaveDurationMs={100}
            renderView={() => <Text className="p-m">Another view</Text>}
            onSave={() =>
              Promise.resolve({
                status: "conflict",
                source: `${template}- [ ] Screenshots\n`,
              })
            }
          />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText("Another view")).toBeVisible();
    await pressSave(canvasElement);
    // the editor takes the place of the view, to show the two versions
    await waitFor(async () => {
      await expect(removedLinesOf(canvasElement, "template.md")).toEqual([
        "Check the **tests** first, then the names.",
        "- [ ] Screenshots",
      ]);
    });
    await expect(canvas.queryByText("Another view")).toBeNull();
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
      await canvas.findByText("The file changed since it was opened."),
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
      canvas.queryByText("The file changed since it was opened."),
    ).toBeNull();
    await userEvent.click(
      canvas.getByRole("button", { name: "Answer the save" }),
    );
    await expect(await canvas.findByText("Saved.")).toBeVisible();
  },
};

export const EditableFileResolvedStory: ThisStory = {
  name: "EditableFile Conflict Resolved",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Conflict resolved">
        <RefetchedCase />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const press = async (name: string): Promise<void> => {
      await userEvent.click(await canvas.findByRole("button", { name }));
    };
    await press("Change it on disk");
    await waitFor(async () => {
      await expect(removedLinesOf(canvasElement)).toHaveLength(1);
    });
    await press("Keep my edits");
    await waitFor(async () => {
      await expect(removedLinesOf(canvasElement)).toEqual([]);
    });
    await expect(editorOf(canvasElement)).toHaveTextContent("/home/ada/web");
    // the draft is now unsaved against the outside change, which Revert opens
    await press("Revert");
    await waitFor(async () => {
      await expect(editorOf(canvasElement)).toHaveTextContent('"projects": {}');
    });
    await expectSaveDisabled(canvasElement);
  },
};

export const EditableFileDiscardedStory: ThisStory = {
  name: "EditableFile Conflict Discarded",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Conflict discarded">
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
    await userEvent.click(
      await within(canvasElement).findByRole("button", {
        name: "Discard my edits",
      }),
    );
    await waitFor(async () => {
      await expect(editorOf(canvasElement)).toHaveTextContent('"projects": {}');
    });
    await expect(editorOf(canvasElement)).not.toHaveTextContent("storefront");
    await expectSaveDisabled(canvasElement);

    // discarded by mistake: undo brings the edits back
    await userEvent.click(editorOf(canvasElement));
    await userEvent.keyboard(modShortcut("z"));
    await waitFor(async () => {
      await expect(editorOf(canvasElement)).toHaveTextContent(
        '"web": "/home/ada/web"',
      );
    });
  },
};

const saveMarkdown = fn(save);

export const EditableFileShortcutStory: ThisStory = {
  name: "EditableFile Typing At The Cursor And Saving",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Typing at the cursor and saving">
        <EditableFile
          language="markdown"
          aria-label="notes.md"
          source="Hello world"
          cursor={5}
          errorToMessage={errorToMessage}
          expectedSaveDurationMs={100}
          onSave={saveMarkdown}
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    saveMarkdown.mockClear();
    const canvas = within(canvasElement);
    const editor = await canvas.findByRole("textbox", { name: "notes.md" });
    await waitFor(async () => {
      await expect(editor).toHaveFocus();
    });
    await userEvent.keyboard(", big");
    await waitFor(async () => {
      await expect(editor).toHaveTextContent("Hello, big world");
    });
    await userEvent.keyboard(modShortcut("s"));
    await expect(await canvas.findByText("Saved.")).toBeVisible();
    await expect(saveMarkdown).toHaveBeenCalledExactlyOnceWith(
      "Hello, big world",
      "Hello world",
    );
  },
};

const reportDirty = fn();

/** A listener made anew at each render, and a file which can be closed. */
function DirtyChangeCase(): ReactNode {
  const [renders, setRenders] = useState(0);
  const [open, setOpen] = useState(true);
  return (
    <Box className="surface surface-sm gap-xs">
      <Button
        text={`Render again (${String(renders)})`}
        onPress={() => {
          setRenders(renders + 1);
        }}
      />
      <Button
        text="Close the file"
        onPress={() => {
          setOpen(false);
        }}
      />
      {open ? (
        <ConfigFile
          onDirtyChange={(dirty) => {
            reportDirty(dirty);
          }}
        />
      ) : null}
    </Box>
  );
}

export const EditableFileDirtyChangeStory: ThisStory = {
  name: "EditableFile Dirty Change",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Dirty change">
        <DirtyChangeCase />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    reportDirty.mockClear();
    const canvas = within(canvasElement);
    const press = async (name: RegExp | string): Promise<void> => {
      await userEvent.click(await canvas.findByRole("button", { name }));
    };
    const expectReports = (...reports: boolean[]): Promise<void> =>
      waitFor(async () => {
        await expect(reportDirty.mock.calls).toEqual(
          reports.map((dirty) => [dirty]),
        );
      });

    await expectSaveDisabled(canvasElement);
    await expectReports();

    await userEvent.click(editorOf(canvasElement));
    await userEvent.keyboard("  ");
    await expectReports(true);
    await press(/^Render again/);
    await expect(
      await canvas.findByRole("button", { name: "Render again (1)" }),
    ).toBeVisible();
    await expectReports(true);

    await press("Revert");
    await expectReports(true, false);

    await userEvent.click(editorOf(canvasElement));
    await userEvent.keyboard(" ");
    await expectReports(true, false, true);
    await press("Close the file");
    await expectReports(true, false, true, false);
  },
};
