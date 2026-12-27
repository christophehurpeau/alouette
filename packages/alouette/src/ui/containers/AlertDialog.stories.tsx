import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { QuestionRegularIcon } from "alouette-icons/phosphor-icons/Question";
import { TrashRegularIcon } from "alouette-icons/phosphor-icons/Trash";
import { type ReactNode, useState } from "react";
import { animationDurationsMs } from "../../animationDurationsMs";
import type { Accent } from "../../core/AlouetteConfig";
import { Button } from "../actions/Button";
import { FormItem } from "../forms/FormItem";
import { InputText } from "../inputs/InputText";
import { Story, accentsWithoutNeutral } from "../story-components/Story";
import { StoryGrid } from "../story-components/StoryGrid";
import { transparentColor } from "../story-components/transparentColor";
import {
  AlertDialog,
  type AlertDialogProps,
  type AlertDialogUsageProps,
  InfoAlertDialog,
  QuestionAlertDialog,
  SuccessAlertDialog,
  WarningAlertDialog,
} from "./AlertDialog";

type ThisStory = StoryObj<typeof AlertDialog>;

// Loose superset of every variant's props: a demo helper accepts any
// combination and forwards a cast-back union to the component under test. The
// spread through JSX loses the discriminated correlation the props already
// satisfy at each call site.
interface AlertDialogDemoProps {
  triggerLabel?: string;
  variant?: AlertDialogProps["variant"];
  title: string;
  children?: ReactNode;
  accent?: AlertDialogProps["accent"];
  icon?: AlertDialogProps["icon"];
  size?: AlertDialogProps["size"];
  onConfirm?: () => void;
  onCancel?: () => void;
  onClose?: () => void;
  confirmText?: ReactNode;
  cancelText?: ReactNode;
  closeText?: ReactNode;
  confirmDisabled?: boolean;
  primaryAction?: "cancel" | "confirm";
}

// Stateful demo wrapper: a trigger button that opens the dialog and manages the
// open/close state, closing it whenever any of its actions fire.
function AlertDialogDemo({
  triggerLabel = "Open",
  accent,
  icon = <QuestionRegularIcon />,
  ...props
}: AlertDialogDemoProps): ReactNode {
  const [visible, setVisible] = useState(false);
  const close = () => {
    setVisible(false);
  };
  const wrapped = (handler?: () => void) => () => {
    close();
    handler?.();
  };
  const actions = (() => {
    switch (props.variant) {
      case "alert":
        return { onClose: wrapped(props.onClose) };
      case "required":
        return { onConfirm: wrapped(props.onConfirm) };
      case "confirm":
      case undefined:
      default:
        return {
          onConfirm: wrapped(props.onConfirm),
          onCancel: wrapped(props.onCancel),
        };
    }
  })();
  return (
    <>
      <Button
        accent={accent}
        text={triggerLabel}
        onPress={() => {
          setVisible(true);
        }}
      />
      <AlertDialog
        {...(props as AlertDialogProps)}
        {...actions}
        accent={accent}
        icon={icon}
        visible={visible}
      />
    </>
  );
}

// Opens one of the usage wrappers, which bakes in the icon and defaults the
// accent; the trigger takes the accent the dialog is expected to default to,
// and `accent` overrides the dialog's.
function UsageDemo({
  Dialog,
  triggerLabel,
  triggerAccent,
  accent,
  title,
  children,
}: {
  Dialog: (props: AlertDialogUsageProps) => ReactNode;
  triggerLabel: string;
  triggerAccent: Accent;
  accent?: Accent;
  title: string;
  children: ReactNode;
}): ReactNode {
  const [visible, setVisible] = useState(false);
  const close = () => {
    setVisible(false);
  };
  return (
    <>
      <Button
        accent={triggerAccent}
        text={triggerLabel}
        onPress={() => {
          setVisible(true);
        }}
      />
      <Dialog
        expectedDurationMs={1000}
        accent={accent}
        title={title}
        visible={visible}
        onConfirm={close}
        onCancel={close}
      >
        {children}
      </Dialog>
    </>
  );
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function rejectAfter(ms: number, message: string): Promise<never> {
  return new Promise((_resolve, reject) => {
    setTimeout(() => {
      reject(new Error(message));
    }, ms);
  });
}

function errorToMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown error";
}

interface AsyncAlertDialogDemoProps {
  triggerLabel: string;
  title: string;
  confirmText?: string;
  children: ReactNode;
  /** Resolving closes the dialog; rejecting keeps it open with the message. */
  onConfirm: () => Promise<void>;
}

// Async counterpart of AlertDialogDemo: the dialog stays open until the promise
// resolves, which is what lets a rejection be shown in place.
function AsyncAlertDialogDemo({
  triggerLabel,
  title,
  confirmText,
  children,
  onConfirm,
}: AsyncAlertDialogDemoProps): ReactNode {
  const [visible, setVisible] = useState(false);
  const close = () => {
    setVisible(false);
  };
  return (
    <>
      <Button
        text={triggerLabel}
        onPress={() => {
          setVisible(true);
        }}
      />
      <WarningAlertDialog
        expectedDurationMs={1000}
        visible={visible}
        title={title}
        confirmText={confirmText}
        errorToMessage={errorToMessage}
        onConfirm={async () => {
          await onConfirm();
          close();
        }}
        onCancel={close}
      >
        {children}
      </WarningAlertDialog>
    </>
  );
}

// A confirmation completed by a field: the commit message of a merge, prefilled
// and editable, the confirm disabled while it is blank.
function ContentAlertDialogDemo({
  triggerLabel,
}: {
  triggerLabel: string;
}): ReactNode {
  const [visible, setVisible] = useState(false);
  const [commitTitle, setCommitTitle] = useState("Add dark mode (#42)");
  const close = () => {
    setVisible(false);
  };
  return (
    <>
      <Button
        accent="success"
        text={triggerLabel}
        onPress={() => {
          setVisible(true);
        }}
      />
      <QuestionAlertDialog
        expectedDurationMs={1000}
        visible={visible}
        accent="success"
        title="Merge this pull request?"
        confirmText="Squash and merge"
        confirmDisabled={commitTitle.trim() === ""}
        content={
          <FormItem
            label="Commit message"
            render={({ labelId, describedBy, invalid, required }) => (
              <InputText
                aria-labelledby={labelId}
                aria-describedby={describedBy}
                aria-required={required}
                invalid={invalid}
                value={commitTitle}
                onChangeText={setCommitTitle}
              />
            )}
          />
        }
        onConfirm={close}
        onCancel={close}
      >
        #42 goes into main.
      </QuestionAlertDialog>
    </>
  );
}

export default {
  title: "alouette/Containers/AlertDialog",
  component: AlertDialog,
  parameters: {
    componentSubtitle:
      "Alert dialog requiring an explicit response. Built on Modal with role=alertdialog. Variants: confirm (cancel + confirm), alert (dismissible acknowledge), required (non-dismissible action).",
  },
  argTypes: {
    title: { control: "text" },
    variant: {
      control: "inline-radio",
      options: ["confirm", "alert", "required"],
    },
    size: { control: "select", options: ["sm", "md", "lg"] },
    accent: { control: "select", options: accentsWithoutNeutral },
    primaryAction: { control: "inline-radio", options: ["confirm", "cancel"] },
  },
} satisfies Meta<typeof AlertDialog>;

export const PreviewAlertDialogStory: ThisStory = {
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    title: "Start project",
    variant: "confirm",
    confirmText: "Start",
  },
  render: (args) => (
    <AlertDialogDemo
      {...args}
      triggerLabel="Start project"
      onConfirm={fn()}
      onCancel={fn()}
    >
      This permanently removes the project and all of its data. This action
      cannot be undone.
    </AlertDialogDemo>
  ),
};

export const Variants: ThisStory = {
  render: () => (
    <Story>
      <Story.Section title="Variants">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="confirm">
            <AlertDialogDemo
              variant="confirm"
              title="Delete project"
              triggerLabel="Confirm"
              confirmText="Delete"
              onConfirm={fn()}
              onCancel={fn()}
            >
              This action cannot be undone.
            </AlertDialogDemo>
          </StoryGrid.Col>

          <StoryGrid.Col title="alert">
            <AlertDialogDemo
              variant="alert"
              accent="info"
              title="Session expired"
              triggerLabel="Alert"
              onClose={fn()}
            >
              You were signed out for inactivity. Sign in again to continue.
            </AlertDialogDemo>
          </StoryGrid.Col>

          <StoryGrid.Col title="required">
            <AlertDialogDemo
              variant="required"
              accent="warning"
              title="Terms updated"
              triggerLabel="Required"
              confirmText="Accept"
              onConfirm={fn()}
            >
              You must accept the updated terms to continue. This dialog cannot
              be dismissed.
            </AlertDialogDemo>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Cancel as primary action">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="irreversible delete">
            <AlertDialogDemo
              primaryAction="cancel"
              title="Delete account"
              triggerLabel="Delete account"
              icon={<TrashRegularIcon />}
              confirmText="Delete"
              onConfirm={fn()}
              onCancel={fn()}
            >
              Your account, projects and invoices are erased immediately. They
              cannot be recovered.
            </AlertDialogDemo>
          </StoryGrid.Col>

          <StoryGrid.Col title="discard work">
            <AlertDialogDemo
              primaryAction="cancel"
              accent="warning"
              title="Discard changes?"
              triggerLabel="Discard"
              confirmText="Discard"
              cancelText="Keep editing"
              onConfirm={fn()}
              onCancel={fn()}
            >
              Your unsaved edits will be lost.
            </AlertDialogDemo>
          </StoryGrid.Col>

          <StoryGrid.Col title="interrupt a process">
            <AlertDialogDemo
              primaryAction="cancel"
              accent="brand"
              title="Stop the import?"
              triggerLabel="Stop import"
              confirmText="Stop import"
              cancelText="Continue"
              onConfirm={fn()}
              onCancel={fn()}
            >
              The 1,204 rows already imported are kept; the rest are skipped.
            </AlertDialogDemo>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Async confirm">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="resolves">
            <AsyncAlertDialogDemo
              title="Delete project"
              triggerLabel="Resolves"
              confirmText="Delete"
              onConfirm={() => delay(1500)}
            >
              The confirm button spins while the request runs; Cancel and the
              backdrop are locked until it settles.
            </AsyncAlertDialogDemo>
          </StoryGrid.Col>

          <StoryGrid.Col title="rejects, message above">
            <AsyncAlertDialogDemo
              title="Delete project"
              triggerLabel="Rejects above"
              confirmText="Delete"
              onConfirm={() =>
                rejectAfter(1500, "Network unreachable. Check your connection.")
              }
            >
              The dialog stays open on failure so the action can be retried.
            </AsyncAlertDialogDemo>
          </StoryGrid.Col>

          <StoryGrid.Col title="rejects, message below">
            <AsyncAlertDialogDemo
              title="Delete project"
              triggerLabel="Rejects below"
              confirmText="Delete"
              onConfirm={() =>
                rejectAfter(1500, "Network unreachable. Check your connection.")
              }
            >
              The dialog stays open on failure so the action can be retried.
            </AsyncAlertDialogDemo>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="With content">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="a field completing the confirmation">
            <ContentAlertDialogDemo triggerLabel="Merge" />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Usages">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="QuestionAlertDialog (danger)">
            <UsageDemo
              Dialog={QuestionAlertDialog}
              triggerAccent="danger"
              title="Leave without saving?"
              triggerLabel="Question"
            >
              Your changes have not been saved yet.
            </UsageDemo>
          </StoryGrid.Col>

          <StoryGrid.Col title="QuestionAlertDialog, accent brand">
            <UsageDemo
              Dialog={QuestionAlertDialog}
              triggerAccent="brand"
              accent="brand"
              title="Switch to the new editor?"
              triggerLabel="Question (brand)"
            >
              You can switch back from the settings.
            </UsageDemo>
          </StoryGrid.Col>

          <StoryGrid.Col title="WarningAlertDialog (warning)">
            <UsageDemo
              Dialog={WarningAlertDialog}
              triggerAccent="warning"
              title="Archive project"
              triggerLabel="Warning"
            >
              Archived projects are read-only until restored.
            </UsageDemo>
          </StoryGrid.Col>

          <StoryGrid.Col title="InfoAlertDialog (info)">
            <UsageDemo
              Dialog={InfoAlertDialog}
              triggerAccent="info"
              title="Maintenance scheduled"
              triggerLabel="Info"
            >
              The service will be briefly unavailable tonight.
            </UsageDemo>
          </StoryGrid.Col>

          <StoryGrid.Col title="SuccessAlertDialog (success)">
            <UsageDemo
              Dialog={SuccessAlertDialog}
              triggerAccent="success"
              title="Payment received"
              triggerLabel="Success"
            >
              Your subscription is now active.
            </UsageDemo>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Accents">
        <StoryGrid.Row flexWrap>
          {accentsWithoutNeutral.map((accent) => (
            <StoryGrid.Col key={accent} title={accent}>
              <AlertDialogDemo
                accent={accent}
                title={`${accent} confirmation`}
                triggerLabel={accent}
                onConfirm={fn()}
                onCancel={fn()}
              >
                The accent themes the icon and the confirm button.
              </AlertDialogDemo>
            </StoryGrid.Col>
          ))}
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Sizes">
        <StoryGrid.Row flexWrap>
          {(["sm", "md", "lg"] as const).map((size) => (
            <StoryGrid.Col key={size} title={size}>
              <AlertDialogDemo
                size={size}
                title={`${size} confirmation`}
                triggerLabel={`Open ${size}`}
                onConfirm={fn()}
                onCancel={fn()}
              >
                A {size} alert dialog caps its width and centers over the
                backdrop.
              </AlertDialogDemo>
            </StoryGrid.Col>
          ))}
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Custom labels and icon">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="Custom text">
            <AlertDialogDemo
              title="Discard changes?"
              triggerLabel="Discard"
              accent="warning"
              confirmText="Discard"
              cancelText="Keep editing"
              onConfirm={fn()}
              onCancel={fn()}
            >
              Your unsaved edits will be lost.
            </AlertDialogDemo>
          </StoryGrid.Col>

          <StoryGrid.Col title="Custom icon">
            <AlertDialogDemo
              title="Delete file"
              triggerLabel="Delete file"
              icon={<TrashRegularIcon />}
              confirmText="Delete"
              onConfirm={fn()}
              onCancel={fn()}
            >
              The file will be moved to trash.
            </AlertDialogDemo>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
    </Story>
  ),
};

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

/**
 * Opens the dialog and waits until react-native-web has faded it in and made
 * it active: only then does it trap the focus, which leaves the trigger, and
 * listen to Escape.
 */
async function openAlertDialog(trigger: HTMLElement): Promise<HTMLElement> {
  await userEvent.click(trigger);
  await waitFor(async () => {
    await expect(trigger).not.toHaveFocus();
  });
  return screen.getByRole("alertdialog");
}

async function expectAlertDialogClosed(timeout?: number): Promise<void> {
  // The panel fades out before react-native-web's Modal unmounts it.
  await waitFor(
    async () => {
      await expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    },
    { timeout },
  );
}

/** Long enough for a dialog Escape had closed to have faded out. */
async function expectStillOpen(dialog: HTMLElement): Promise<void> {
  await wait(animationDurationsMs.fade * 2);
  await expect(screen.getByRole("alertdialog")).toBe(dialog);
}

export const Tests: StoryObj<typeof AlertDialog> = {
  name: "AlertDialog Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Confirm variant">
        <AlertDialogDemo
          variant="confirm"
          title="Delete project"
          triggerLabel="Open confirm"
          confirmText="Delete"
          onConfirm={fn()}
          onCancel={fn()}
        >
          This action cannot be undone.
        </AlertDialogDemo>
      </Story.Section>
      <Story.Section title="Cancel as primary action">
        <AlertDialogDemo
          primaryAction="cancel"
          title="Delete account"
          triggerLabel="Open cancel primary"
          confirmText="Delete"
          onConfirm={fn()}
          onCancel={fn()}
        >
          Your account is erased immediately.
        </AlertDialogDemo>
      </Story.Section>
      <Story.Section title="Alert variant">
        <AlertDialogDemo
          variant="alert"
          accent="info"
          title="Session expired"
          triggerLabel="Open alert"
          onClose={fn()}
        >
          You were signed out.
        </AlertDialogDemo>
      </Story.Section>
      <Story.Section title="Required variant">
        <AlertDialogDemo
          variant="required"
          accent="warning"
          title="Terms updated"
          triggerLabel="Open required"
          confirmText="Accept"
          onConfirm={fn()}
        >
          You must accept to continue.
        </AlertDialogDemo>
      </Story.Section>
      <Story.Section title="Async confirm">
        <AsyncAlertDialogDemo
          title="Delete project"
          triggerLabel="Open async confirm"
          confirmText="Delete"
          onConfirm={() => delay(1500)}
        >
          The dialog is locked while the request runs.
        </AsyncAlertDialogDemo>
      </Story.Section>
      <Story.Section title="Async confirm failure">
        <AsyncAlertDialogDemo
          title="Delete file"
          triggerLabel="Open failing confirm"
          confirmText="Delete"
          onConfirm={() => rejectAfter(200, "Network unreachable")}
        >
          The failure is shown in the footer.
        </AsyncAlertDialogDemo>
      </Story.Section>
      <Story.Section title="With content">
        <ContentAlertDialogDemo triggerLabel="Open with content" />
      </Story.Section>
      <Story.Section title="Preset default accents">
        <StoryGrid.Row flexWrap>
          <UsageDemo
            Dialog={QuestionAlertDialog}
            triggerAccent="danger"
            title="Question preset"
            triggerLabel="Open question preset"
          >
            Danger by default.
          </UsageDemo>
          <UsageDemo
            Dialog={WarningAlertDialog}
            triggerAccent="warning"
            title="Warning preset"
            triggerLabel="Open warning preset"
          >
            Warning by default.
          </UsageDemo>
          <UsageDemo
            Dialog={InfoAlertDialog}
            triggerAccent="info"
            title="Info preset"
            triggerLabel="Open info preset"
          >
            Info by default.
          </UsageDemo>
          <UsageDemo
            Dialog={SuccessAlertDialog}
            triggerAccent="success"
            title="Success preset"
            triggerLabel="Open success preset"
          >
            Success by default.
          </UsageDemo>
          <UsageDemo
            Dialog={InfoAlertDialog}
            triggerAccent="brand"
            accent="brand"
            title="Overridden preset"
            triggerLabel="Open overridden preset"
          >
            The caller's accent wins.
          </UsageDemo>
        </StoryGrid.Row>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step(
      "confirm: labelled, described, closed by its actions",
      async () => {
        const dialog = await openAlertDialog(
          canvas.getByRole("button", { name: "Open confirm" }),
        );
        await expect(dialog).toHaveAttribute("aria-modal", "true");
        await expect(dialog).toHaveAccessibleName("Delete project");
        await expect(dialog).toHaveAccessibleDescription(
          "This action cannot be undone.",
        );
        await expect(
          within(dialog).getByRole("heading", {
            level: 2,
            name: "Delete project",
          }),
        ).toBeVisible();
        await expect(within(dialog).getByRole("paragraph")).toHaveTextContent(
          "This action cannot be undone.",
        );
        await userEvent.click(
          within(dialog).getByRole("button", { name: "Delete" }),
        );
        await expectAlertDialogClosed();
      },
    );

    await step("confirm: Escape cancels", async () => {
      await openAlertDialog(
        canvas.getByRole("button", { name: "Open confirm" }),
      );
      await userEvent.keyboard("{Escape}");
      await expectAlertDialogClosed();
    });

    await step("cancel as primary action", async () => {
      // Cancel takes a filled ground and the confirm drops to soft (no ground
      // at rest), without the buttons trading places.
      const cancelPrimary = await openAlertDialog(
        canvas.getByRole("button", { name: "Open cancel primary" }),
      );
      const cancelButton = within(cancelPrimary).getByRole("button", {
        name: "Cancel",
      });
      const deleteButton = within(cancelPrimary).getByRole("button", {
        name: "Delete",
      });
      await expect(
        within(cancelPrimary)
          .getAllByRole("button")
          .map((button) => button.textContent),
      ).toEqual(["Cancel", "Delete"]);
      await expect(getComputedStyle(cancelButton).backgroundColor).not.toMatch(
        transparentColor,
      );
      await expect(getComputedStyle(deleteButton).backgroundColor).toMatch(
        transparentColor,
      );
      await userEvent.click(cancelButton);
      await expectAlertDialogClosed();
    });

    await step("alert: a single acknowledge action", async () => {
      const alert = await openAlertDialog(
        canvas.getByRole("button", { name: "Open alert" }),
      );
      await expect(alert).toHaveAccessibleName("Session expired");
      await expect(
        within(alert).queryByRole("button", { name: "Cancel" }),
      ).not.toBeInTheDocument();
      await userEvent.click(within(alert).getByRole("button", { name: "OK" }));
      await expectAlertDialogClosed();
    });

    await step("required: Escape does not dismiss", async () => {
      const required = await openAlertDialog(
        canvas.getByRole("button", { name: "Open required" }),
      );
      await expect(required).toHaveAccessibleName("Terms updated");
      await userEvent.keyboard("{Escape}");
      await expectStillOpen(required);
      await userEvent.click(
        within(required).getByRole("button", { name: "Accept" }),
      );
      await expectAlertDialogClosed();
    });

    await step("async: pending locks Cancel and Escape", async () => {
      const asyncDialog = await openAlertDialog(
        canvas.getByRole("button", { name: "Open async confirm" }),
      );
      await userEvent.click(
        within(asyncDialog).getByRole("button", { name: "Delete" }),
      );
      await waitFor(async () => {
        await expect(
          within(asyncDialog).getByRole("button", { name: "Cancel" }),
        ).toHaveAttribute("aria-disabled", "true");
      });
      await userEvent.keyboard("{Escape}");
      await expectStillOpen(asyncDialog);
      // Closed by the caller once the promise resolves.
      await expectAlertDialogClosed(3000);
    });

    await step("async failure: shown in place, retryable", async () => {
      const failingDialog = await openAlertDialog(
        canvas.getByRole("button", { name: "Open failing confirm" }),
      );
      await userEvent.click(
        within(failingDialog).getByRole("button", { name: "Delete" }),
      );
      await waitFor(async () => {
        await expect(
          within(failingDialog).getByText("Network unreachable"),
        ).toBeVisible();
      });
      await expect(screen.getByRole("alertdialog")).toBeInTheDocument();
      await expect(
        within(failingDialog).getByRole("button", { name: "Cancel" }),
      ).not.toHaveAttribute("aria-disabled", "true");
      const message = within(failingDialog).getByRole("alert");
      const confirmButton = within(failingDialog).getByRole("button", {
        name: "Delete",
      });
      await expect(message.getBoundingClientRect().width).toBeGreaterThan(
        confirmButton.getBoundingClientRect().width,
      );
      await userEvent.click(
        within(failingDialog).getByRole("button", { name: "Cancel" }),
      );
      await expectAlertDialogClosed();
    });

    await step("content: a field outside the description", async () => {
      const contentDialog = await openAlertDialog(
        canvas.getByRole("button", { name: "Open with content" }),
      );
      await expect(contentDialog).toHaveAccessibleDescription(
        "#42 goes into main.",
      );
      const field = within(contentDialog).getByLabelText("Commit message");
      await expect(field).toHaveValue("Add dark mode (#42)");
      const mergeButton = within(contentDialog).getByRole("button", {
        name: "Squash and merge",
      });
      await userEvent.clear(field);
      await expect(mergeButton).toHaveAttribute("aria-disabled", "true");
      await userEvent.type(field, "Add dark mode");
      await expect(mergeButton).not.toHaveAttribute("aria-disabled", "true");
      await userEvent.click(mergeButton);
      await expectAlertDialogClosed();
    });

    // Each trigger wears the accent its preset is expected to take: the
    // confirm buttons are the same tonal ground.
    for (const preset of [
      "question",
      "warning",
      "info",
      "success",
      "overridden",
    ]) {
      await step(`${preset} preset accent`, async () => {
        const trigger = canvas.getByRole("button", {
          name: `Open ${preset} preset`,
        });
        const dialog = await openAlertDialog(trigger);
        await expect(
          getComputedStyle(
            within(dialog).getByRole("button", { name: "Confirm" }),
          ).backgroundColor,
        ).toBe(getComputedStyle(trigger).backgroundColor);
        await userEvent.click(
          within(dialog).getByRole("button", { name: "Cancel" }),
        );
        await expectAlertDialogClosed();
      });
    }
  },
};
