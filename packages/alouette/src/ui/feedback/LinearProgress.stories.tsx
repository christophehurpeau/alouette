import { expect, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Box } from "../containers/Box";
import { IndeterminateToggleDemo } from "../story-components/IndeterminateToggleDemo";
import { Story } from "../story-components/Story";
import { IndeterminateLinearProgress, LinearProgress } from "./LinearProgress";

type ThisStory = StoryObj<typeof LinearProgress>;

export default {
  title: "alouette/Feedback/LinearProgress",
  component: LinearProgress,
  parameters: {
    componentSubtitle:
      "Bar pinned to the top of its container that fills to a known completion percentage",
  },
  argTypes: {
    progress: {
      description: "Known completion percentage, 0-100",
      control: { type: "range", min: 0, max: 100 },
    },
    hidden: {
      description: "Hide the bar, e.g. once the operation completes",
      control: "boolean",
    },
    accent: {
      description: "Accent used for the bar's fill color",
      control: "select",
      options: ["brand", "danger", "info", "success", "warning"],
    },
    size: {
      description: "Thickness of the bar",
      control: "select",
      options: ["xs", "sm", "md", "lg"],
    },
  },
} satisfies Meta<typeof LinearProgress>;

export const LinearProgressPreviewStory: ThisStory = {
  name: "LinearProgress Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { progress: 60 },
  render: (args) => (
    <Box className="relative h-16 w-80 overflow-hidden rounded-sm bg-lowered">
      <LinearProgress {...args} />
    </Box>
  ),
};

export const LinearProgressVariantsStory: ThisStory = {
  name: "LinearProgress Variants",
  render: () => (
    <Story>
      <Story.Section title="Progress">
        <Box className="relative h-16 w-80 overflow-hidden rounded-sm bg-lowered">
          <LinearProgress progress={0} />
        </Box>
        <Box className="relative h-16 w-80 overflow-hidden rounded-sm bg-lowered">
          <LinearProgress progress={20} />
        </Box>
        <Box className="relative h-16 w-80 overflow-hidden rounded-sm bg-lowered">
          <LinearProgress progress={60} />
        </Box>
        <Box className="relative h-16 w-80 overflow-hidden rounded-sm bg-lowered">
          <LinearProgress progress={100} />
        </Box>
      </Story.Section>

      <Story.Section title="Accents">
        <Box className="relative h-16 w-80 overflow-hidden rounded-sm bg-lowered">
          <LinearProgress progress={60} accent="danger" />
        </Box>
        <Box className="relative h-16 w-80 overflow-hidden rounded-sm bg-lowered">
          <LinearProgress progress={60} accent="success" />
        </Box>
      </Story.Section>

      <Story.Section title="Hidden">
        <Box className="relative h-16 w-80 overflow-hidden rounded-sm bg-lowered">
          <LinearProgress hidden progress={60} />
        </Box>
      </Story.Section>

      <Story.Section title="Sizes">
        <Box className="relative h-16 w-80 overflow-hidden rounded-sm bg-lowered">
          <LinearProgress progress={60} size="xs" />
        </Box>
        <Box className="relative h-16 w-80 overflow-hidden rounded-sm bg-lowered">
          <LinearProgress progress={60} size="sm" />
        </Box>
        <Box className="relative h-16 w-80 overflow-hidden rounded-sm bg-lowered">
          <LinearProgress progress={60} size="md" />
        </Box>
        <Box className="relative h-16 w-80 overflow-hidden rounded-sm bg-lowered">
          <LinearProgress progress={60} size="lg" />
        </Box>
      </Story.Section>

      <Story.Section title="Indeterminate">
        <IndeterminateToggleDemo
          boxClassName="relative h-16 w-80 overflow-hidden rounded-sm bg-lowered"
          render={(loading) => (
            <IndeterminateLinearProgress loading={loading} />
          )}
        />
      </Story.Section>
    </Story>
  ),
};

export const LinearProgressTestsStory: ThisStory = {
  name: "LinearProgress Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Determinate">
        <Box className="relative h-16 w-80 overflow-hidden rounded-sm bg-lowered">
          <LinearProgress progress={42.4} aria-label="Uploading photo" />
        </Box>
        <Box className="relative h-16 w-80 overflow-hidden rounded-sm bg-lowered">
          <LinearProgress progress={140} aria-label="Past the end" />
        </Box>
        <Box className="relative h-16 w-80 overflow-hidden rounded-sm bg-lowered">
          <LinearProgress progress={-20} aria-label="Before the start" />
        </Box>
        <Box className="relative h-16 w-80 overflow-hidden rounded-sm bg-lowered">
          <LinearProgress hidden progress={60} aria-label="Finished upload" />
        </Box>
      </Story.Section>
      <Story.Section title="Indeterminate">
        <IndeterminateToggleDemo
          boxClassName="relative h-16 w-80 overflow-hidden rounded-sm bg-lowered"
          render={(loading) => (
            <IndeterminateLinearProgress
              loading={loading}
              aria-label="Fetching pull requests"
            />
          )}
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const fillWidth = (bar: HTMLElement): string => {
      const fill = bar.firstElementChild;
      if (!(fill instanceof HTMLElement)) {
        throw new TypeError("Expected a fill");
      }
      return fill.style.width;
    };

    const uploading = canvas.getByRole("progressbar", {
      name: "Uploading photo",
    });
    await expect(uploading).toHaveAttribute("aria-valuemin", "0");
    await expect(uploading).toHaveAttribute("aria-valuemax", "100");
    await expect(uploading).toHaveAttribute("aria-valuenow", "42");

    // Out of range values are clamped, in the fill and in what is announced.
    const pastTheEnd = canvas.getByRole("progressbar", {
      name: "Past the end",
    });
    await expect(pastTheEnd).toHaveAttribute("aria-valuenow", "100");
    await expect(fillWidth(pastTheEnd)).toBe("100%");
    const beforeTheStart = canvas.getByRole("progressbar", {
      name: "Before the start",
    });
    await expect(beforeTheStart).toHaveAttribute("aria-valuenow", "0");
    await expect(fillWidth(beforeTheStart)).toBe("0%");

    // A faded-out bar is not announced.
    await expect(
      canvas.queryByRole("progressbar", { name: "Finished upload" }),
    ).toBe(null);

    // Indeterminate: exposed while loading, without a value.
    await expect(
      canvas.queryByRole("progressbar", { name: "Fetching pull requests" }),
    ).toBe(null);
    await userEvent.click(canvas.getByRole("button", { name: "Start" }));
    const fetching = canvas.getByRole("progressbar", {
      name: "Fetching pull requests",
    });
    await expect(fetching).not.toHaveAttribute("aria-valuenow");
    await waitFor(async () => {
      await expect(fillWidth(fetching)).not.toBe("1%");
    });

    // Once done the bar fills, then fades out, and is reset only once
    // invisible: it never shrinks back while it can still be seen.
    await userEvent.click(canvas.getByRole("button", { name: "Stop" }));
    await waitFor(async () => {
      await expect(fillWidth(fetching)).toBe("100%");
    });
    await waitFor(
      async () => {
        await expect(fillWidth(fetching)).not.toBe("100%");
      },
      { timeout: 3000, interval: 10 },
    );
    await expect(Number(getComputedStyle(fetching).opacity)).toBeLessThan(0.1);
    await expect(
      canvas.queryByRole("progressbar", { name: "Fetching pull requests" }),
    ).toBe(null);
  },
};
