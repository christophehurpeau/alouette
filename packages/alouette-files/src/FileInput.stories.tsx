import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  AccentScope,
  Box,
  DensityScope,
  Form,
  FormField,
  FormSubmitButton,
  Story,
  StoryGrid,
  View,
} from "alouette";
import type { ReactNode } from "react";
import { FileInput, type FileInputProps } from "./FileInput";
import type { PickedFile } from "./pickedFile";
import { dragFiles, textFile } from "./storyFiles";

type ThisStory = StoryObj<typeof FileInput>;

function FileInputCol({
  title,
  ...props
}: FileInputProps & { title: string }): ReactNode {
  return (
    <StoryGrid.Col title={title}>
      <View className="w-[320px]">
        <FileInput aria-label="Attachments" {...props} />
      </View>
    </StoryGrid.Col>
  );
}

export default {
  title: "alouette-files/FileInput",
  component: FileInput,
  parameters: {
    componentSubtitle:
      "Files of any type, picked in the system's picker or dropped on web.",
  },
  argTypes: {
    maxFiles: { control: "number" },
    maxSizeBytes: { control: "number" },
    locale: { control: "text" },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
  },
} satisfies Meta<typeof FileInput>;

export const FileInputPreviewStory: ThisStory = {
  name: "FileInput Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { "aria-label": "Attachments" },
  render: (args) => <FileInput {...args} />,
};

export const FileInputVariantsStory: ThisStory = {
  name: "FileInput Variants",
  render: () => (
    <Story>
      <Story.Section title="Several files">
        <StoryGrid.Row flexWrap>
          <FileInputCol title="empty" />
          <FileInputCol
            title="files"
            defaultValue={[
              { id: "cv", name: "cv.pdf", size: 184_320 },
              { id: "letter", name: "cover-letter.md", size: 2048 },
            ]}
          />
          <FileInputCol
            title="maxFiles reached"
            maxFiles={2}
            defaultValue={[
              { id: "cv", name: "cv.pdf", size: 184_320 },
              { id: "letter", name: "cover-letter.md", size: 2048 },
            ]}
          />
          <FileInputCol
            title="long name, unknown size"
            defaultValue={[
              {
                id: "long",
                name: "minutes-of-the-quarterly-planning-meeting-of-december-2026.pdf",
                size: 12_582_912,
              },
              {
                id: "unknown",
                name: "minutes-of-the-quarterly-planning-meeting-of-december-2026.pdf",
              },
            ]}
          />
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="One file">
        <StoryGrid.Row flexWrap>
          <FileInputCol title="empty" maxFiles={1} />
          <FileInputCol
            title="a file"
            maxFiles={1}
            defaultValue={[{ id: "cv", name: "cv.pdf", size: 184_320 }]}
          />
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="States">
        <StoryGrid.Row flexWrap>
          <FileInputCol disabled title="disabled" />
          <FileInputCol
            disabled
            title="disabled, a file"
            defaultValue={[{ id: "cv", name: "cv.pdf", size: 184_320 }]}
          />
          <FileInputCol invalid title="invalid" />
          <FileInputCol
            invalid
            title="invalid, a file"
            defaultValue={[{ id: "cv", name: "cv.pdf", size: 184_320 }]}
          />
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Accent, surface and density">
        <StoryGrid.Row flexWrap>
          <FileInputCol
            title="accent"
            accent="brand"
            defaultValue={[{ id: "cv", name: "cv.pdf", size: 184_320 }]}
          />
          <StoryGrid.Col title="on a surface, inherited accent">
            <AccentScope accent="info">
              <Box className="surface w-[320px]">
                <FileInput
                  aria-label="Attachments"
                  defaultValue={[{ id: "cv", name: "cv.pdf", size: 184_320 }]}
                />
              </Box>
            </AccentScope>
          </StoryGrid.Col>
          <StoryGrid.Col title="compact">
            <DensityScope density="compact">
              <View className="w-[320px]">
                <FileInput
                  aria-label="Attachments"
                  defaultValue={[{ id: "cv", name: "cv.pdf", size: 184_320 }]}
                />
              </View>
            </DensityScope>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Locale">
        <StoryGrid.Row flexWrap>
          <FileInputCol
            title="unset"
            defaultValue={[{ id: "cv", name: "cv.pdf", size: 1_572_864 }]}
          />
          <FileInputCol
            title="fr-FR"
            locale="fr-FR"
            defaultValue={[{ id: "cv", name: "cv.pdf", size: 1_572_864 }]}
          />
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Narrow, translated">
        <View className="w-[200px]">
          <FileInput
            aria-label="Pièces jointes"
            labels={{
              choose: "Choisir des fichiers",
              drop: "ou les déposer ici",
              fileSize: (bytes) => `${Math.round(bytes / 1024)} Ko`,
            }}
            defaultValue={[{ id: "cv", name: "cv.pdf", size: 184_320 }]}
          />
        </View>
      </Story.Section>
    </Story>
  ),
};

export const FileInputDraggingStory: ThisStory = {
  name: "FileInput Dragging",
  render: () => (
    <Story>
      <Story.Section title="Files held over the zone">
        <View className="w-[320px]">
          <FileInput aria-label="Attachments" />
        </View>
      </Story.Section>
      <Story.Section title="Accented">
        <View className="w-[320px]">
          <FileInput accent="brand" aria-label="Accented" />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const zone of canvas.getAllByRole("button")) {
      const heightAtRest = zone.offsetHeight;
      const groundAtRest = getComputedStyle(zone).backgroundColor;
      dragFiles("dragenter", zone, [textFile("cv.pdf")]);
      await waitFor(async () => {
        await expect(getComputedStyle(zone).backgroundColor).not.toBe(
          groundAtRest,
        );
      });
      // A zone that moved under the pointer would lose the drag.
      await expect(zone.offsetHeight).toBe(heightAtRest);
    }
  },
};

export const FileInputRefusedStory: ThisStory = {
  name: "FileInput Refused",
  render: () => (
    <Story>
      <Story.Section title="Refused files">
        <View className="w-[320px]">
          <FileInput
            aria-label="Attachments"
            accept={["application/pdf"]}
            maxSizeBytes={1024}
            maxFiles={2}
          />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const field of canvas.getAllByRole("group")) {
      const inField = within(field);
      dragFiles("drop", inField.getByRole("button"), [
        textFile("cv.pdf", "application/pdf"),
        textFile("notes.md", "text/markdown"),
        textFile("scan-of-the-signed-contract.pdf", "application/pdf", 2048),
        textFile("letter.pdf", "application/pdf"),
        textFile("a.pdf", "application/pdf"),
        textFile("b.pdf", "application/pdf"),
        textFile("c.pdf", "application/pdf"),
        textFile("d.pdf", "application/pdf"),
      ]);
      const alert = inField.getByRole("alert");
      await waitFor(async () => {
        await expect(alert).toHaveTextContent("Type not accepted: notes.md");
      });
      await expect(alert).toHaveTextContent(
        "Larger than 1 KB: scan-of-the-signed-contract.pdf",
      );
      await expect(alert).toHaveTextContent(
        "Only 2 files can be added: a.pdf, b.pdf, c.pdf +1",
      );
      await expect(inField.getAllByRole("listitem")).toHaveLength(2);
    }
  },
};

export const FileInputTestsStory: ThisStory = {
  name: "FileInput Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onValueChange: fn(), onBlur: fn() },
  render: ({ onValueChange, onBlur }) => (
    <Story noDarkMode>
      <FileInput
        aria-label="Attachments"
        accept={["text/plain", ".md"]}
        maxFiles={3}
        onValueChange={onValueChange}
        onBlur={onBlur}
      />
      <FileInput
        aria-label="Contract"
        maxFiles={1}
        defaultValue={[{ id: "old", name: "old.pdf" }]}
      />
      <FileInput disabled aria-label="Locked" />
      <FileInput
        aria-label="Factures"
        locale="fr-FR"
        defaultValue={[{ id: "invoice", name: "mars.pdf", size: 1536 }]}
      />
    </Story>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const field = within(canvas.getByRole("group", { name: "Attachments" }));
    const zone = field.getByRole("button", {
      name: "Choose files or drop them here",
    });
    const input =
      canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!;
    await expect(input.accept).toBe("text/plain,.md");
    await expect(input.multiple).toBe(true);

    // The keyboard reaches the zone, which opens the browser's dialog.
    const openDialog = fn((event: Event) => {
      event.preventDefault();
    });
    input.addEventListener("click", openDialog, { once: true });
    await userEvent.tab();
    await expect(zone).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(openDialog).toHaveBeenCalledTimes(1);

    // Closed without a choice, the field is left untouched.
    input.dispatchEvent(new Event("cancel", { bubbles: true }));
    await expect(args.onBlur).toHaveBeenCalledTimes(1);
    await expect(args.onValueChange).not.toHaveBeenCalled();

    const first = textFile("first.txt");
    await userEvent.upload(input, first);
    await expect(args.onBlur).toHaveBeenCalledTimes(2);
    await expect(args.onValueChange).toHaveBeenLastCalledWith([
      expect.objectContaining({
        name: "first.txt",
        size: first.size,
        mimeType: "text/plain",
        file: first,
      }),
    ]);

    // A drop adds to what is held; a type the browser does not know is read
    // from the extension.
    dragFiles("drop", zone, [textFile("second.md", ""), textFile("third.txt")]);
    await waitFor(async () => {
      await expect(field.getAllByRole("listitem")).toHaveLength(3);
    });

    // Full, the zone keeps the focus but neither opens nor takes a drop.
    zone.focus();
    await expect(zone).toHaveTextContent("No more files can be added");
    await expect(zone).toHaveFocus();
    dragFiles("drop", zone, [textFile("fourth.txt")]);
    await expect(args.onValueChange).toHaveBeenCalledTimes(2);

    // The focus goes to the button taking the place of the pressed one, then
    // to the one before, then to the zone.
    await userEvent.click(
      field.getByRole("button", { name: "Remove second.md" }),
    );
    await expect(
      field.getByRole("button", { name: "Remove third.txt" }),
    ).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(
      field.getByRole("button", { name: "Remove first.txt" }),
    ).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(zone).toHaveFocus();
    await expect(args.onValueChange).toHaveBeenLastCalledWith([]);
    await waitFor(async () => {
      await expect(field.queryAllByRole("listitem")).toHaveLength(0);
    });

    // A refused file changes nothing, and the message can be dismissed.
    await expect(args.onValueChange).toHaveBeenCalledTimes(5);
    dragFiles("drop", zone, [textFile("photo.png", "image/png")]);
    await userEvent.click(
      await field.findByRole("button", { name: "Dismiss" }),
    );
    await expect(zone).toHaveFocus();
    await waitFor(async () => {
      await expect(field.queryByText(/photo\.png/)).toBe(null);
    });
    await expect(args.onValueChange).toHaveBeenCalledTimes(5);

    // A field of one file replaces it.
    const single = within(canvas.getByRole("group", { name: "Contract" }));
    dragFiles(
      "drop",
      single.getByRole("button", { name: /^Choose another file/ }),
      [textFile("new.pdf", "application/pdf")],
    );
    await single.findByRole("listitem", { name: "new.pdf" });
    await waitFor(async () => {
      await expect(single.queryByRole("listitem", { name: "old.pdf" })).toBe(
        null,
      );
    });

    // A disabled one takes nothing, and keeps the browser from opening the file.
    const locked = within(canvas.getByRole("group", { name: "Locked" }));
    const lockedZone = locked.getByRole("button");
    await expect(lockedZone).toBeDisabled();
    const drop = dragFiles("drop", lockedZone, [textFile("a.txt")]);
    await expect(drop.defaultPrevented).toBe(true);
    await expect(locked.queryAllByRole("listitem")).toHaveLength(0);

    // The sizes take the separator of the locale.
    const invoices = within(canvas.getByRole("group", { name: "Factures" }));
    await expect(invoices.getByText("1,5 KB")).toBeVisible();
  },
};

interface ApplicationValues {
  resume: readonly PickedFile[];
}

const onApplicationSubmit = fn();

function ApplicationForm(): ReactNode {
  return (
    <Form<ApplicationValues>
      defaultValues={{ resume: [] }}
      render={({ control, submit, submission }) => (
        <View className="w-[320px] gap-m">
          <FormField
            control={control}
            name="resume"
            label="Resume"
            required="Add your resume."
            render={({ field, labelId, describedBy, invalid }) => (
              <FileInput
                ref={field.ref}
                accept={["application/pdf"]}
                maxFiles={1}
                value={field.value}
                invalid={invalid}
                aria-labelledby={labelId}
                aria-describedby={describedBy}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
          <FormSubmitButton
            label="Apply"
            expectedDurationMs={100}
            errorToMessage={() => "The application could not be sent."}
            submission={submission}
            onPress={submit}
          />
        </View>
      )}
      onSubmit={onApplicationSubmit}
    />
  );
}

export const FileInputFormStory: ThisStory = {
  name: "FileInput Form",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="In a form">
        <ApplicationForm />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    onApplicationSubmit.mockClear();
    const canvas = within(canvasElement);
    const field = canvas.getByRole("group", { name: "Resume" });
    const zone = within(field).getByRole("button", { name: /^Choose a file/ });
    const submitButton = canvas.getByRole("button", { name: "Apply" });

    // Left empty, a required field is in error and takes the focus.
    await userEvent.click(submitButton);
    await waitFor(async () => {
      await expect(field).toHaveAttribute("aria-invalid", "true");
    });
    await expect(zone).toHaveAccessibleDescription("Add your resume.");
    await waitFor(async () => {
      await expect(zone).toHaveFocus();
    });
    await expect(onApplicationSubmit).not.toHaveBeenCalled();

    const resume = textFile("cv.pdf", "application/pdf");
    dragFiles("drop", zone, [resume]);
    await waitFor(async () => {
      await expect(field).toHaveAttribute("aria-invalid", "false");
    });
    await userEvent.click(submitButton);
    await waitFor(async () => {
      await expect(onApplicationSubmit).toHaveBeenCalledTimes(1);
    });
    // The form hands the browser's file over as is.
    const [values] = onApplicationSubmit.mock.calls[0] as [ApplicationValues];
    await expect(values.resume[0]?.file).toBe(resume);
    // The errors have folded away.
    await waitFor(async () => {
      await expect(canvas.queryByText("Add your resume.")).toBe(null);
      await expect(
        canvas.queryByText("The application could not be sent."),
      ).toBe(null);
    });
  },
};
