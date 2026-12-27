import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useEffect, useState } from "react";
import { Button } from "../actions/Button";
import { PressableListItem } from "../actions/PressableListItem";
import { Box } from "../containers/Box";
import { FormItem } from "../forms/FormItem";
import { InputText } from "../inputs/InputText";
import { ScrollView } from "../primitives/ScrollView";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { LoadingOverlay, type LoadingOverlayProps } from "./LoadingOverlay";

type ThisStory = StoryObj<typeof LoadingOverlay>;

function UsageLines(): ReactNode {
  return (
    <View className="gap-m">
      <Text className="font-heading-bold text-lg">Storage</Text>
      <View className="flex-row justify-between gap-m">
        <Text>Documents</Text>
        <Text className="text-muted">1.2 GB</Text>
      </View>
      <View className="flex-row justify-between gap-m">
        <Text>Photos</Text>
        <Text className="text-muted">8.4 GB</Text>
      </View>
    </View>
  );
}

function RepositoryRow({ index }: { index: number }): ReactNode {
  return (
    <PressableListItem onPress={fn()}>
      <Text>{`alouette #${index + 1}`}</Text>
    </PressableListItem>
  );
}

function RepositoryList({ count }: { count: number }): ReactNode {
  return (
    <View className="gap-xs">
      {Array.from({ length: count }, (_, index) => (
        <RepositoryRow key={index} index={index} />
      ))}
    </View>
  );
}

function ProfileForm(): ReactNode {
  const [name, setName] = useState("Ada Lovelace");
  const [city, setCity] = useState("London");
  return (
    <View className="gap-m">
      <FormItem
        label="Name"
        render={({ labelId }) => (
          <InputText
            aria-labelledby={labelId}
            value={name}
            onChangeText={setName}
          />
        )}
      />
      <FormItem
        label="City"
        render={({ labelId }) => (
          <InputText
            aria-labelledby={labelId}
            value={city}
            onChangeText={setCity}
          />
        )}
      />
      <Button text="Save" onPress={fn()} />
    </View>
  );
}

interface FilterableListProps extends Pick<
  LoadingOverlayProps,
  "delayMs" | "minDurationMs"
> {
  /** How long each refresh takes. */
  loadMs: number;
}

/** Editing the filter refreshes the list both are in. */
function FilterableList({
  loadMs,
  ...overlayProps
}: FilterableListProps): ReactNode {
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [pressCount, setPressCount] = useState(0);
  useEffect(() => {
    if (!loading) return undefined;
    const timer = setTimeout(() => {
      setLoading(false);
    }, loadMs);
    return () => {
      clearTimeout(timer);
    };
  }, [loading, loadMs]);

  return (
    <View className="items-start gap-m">
      <LoadingOverlay
        {...overlayProps}
        loading={loading}
        label="Loading repositories"
        className="w-[320px]"
      >
        <View className="gap-xs">
          <InputText
            aria-label="Filter"
            value={filter}
            onChangeText={(value) => {
              setFilter(value);
              setLoading(true);
            }}
          />
          <PressableListItem
            onPress={() => {
              setPressCount((count) => count + 1);
            }}
          >
            <Text>alouette</Text>
          </PressableListItem>
        </View>
      </LoadingOverlay>
      <Text>{`Presses: ${pressCount}`}</Text>
      <Button accent="neutral" text="Outside" onPress={fn()} />
    </View>
  );
}

function isInert(element: Element): boolean {
  return element.closest("[inert]") !== null;
}

export default {
  title: "alouette/Feedback/LoadingOverlay",
  component: LoadingOverlay,
  parameters: {
    componentSubtitle:
      "Keeps the content of a region in place, dimmed and inert, while it refreshes",
  },
  argTypes: {
    loading: { control: "boolean" },
    label: { control: "text" },
    accent: {
      control: "select",
      options: ["brand", "danger", "info", "success", "warning"],
    },
  },
} satisfies Meta<typeof LoadingOverlay>;

export const LoadingOverlayPreviewStory: ThisStory = {
  name: "LoadingOverlay Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { loading: true, label: "Loading storage" },
  render: (args) => (
    <LoadingOverlay {...args}>
      <Box className="surface">
        <UsageLines />
      </Box>
    </LoadingOverlay>
  ),
};

export const LoadingOverlayVariantsStory: ThisStory = {
  name: "LoadingOverlay Variants",
  render: () => (
    <Story>
      <Story.Section title="At rest">
        <LoadingOverlay loading={false} label="Loading storage">
          <Box className="surface">
            <UsageLines />
          </Box>
        </LoadingOverlay>
      </Story.Section>
      <Story.Section title="Around a card">
        <LoadingOverlay loading delayMs={0} label="Loading storage">
          <Box className="surface">
            <UsageLines />
          </Box>
        </LoadingOverlay>
      </Story.Section>
      <Story.Section title="Inside a card">
        <Box className="surface">
          <LoadingOverlay loading delayMs={0} label="Loading storage">
            <UsageLines />
          </LoadingOverlay>
        </Box>
      </Story.Section>
      <Story.Section title="Single row">
        <LoadingOverlay loading delayMs={0} label="Loading repositories">
          <RepositoryList count={1} />
        </LoadingOverlay>
      </Story.Section>
      <Story.Section title="Tall list">
        <LoadingOverlay loading delayMs={0} label="Loading repositories">
          <RepositoryList count={10} />
        </LoadingOverlay>
      </Story.Section>
      <Story.Section title="Form">
        <LoadingOverlay loading delayMs={0} label="Saving profile">
          <ProfileForm />
        </LoadingOverlay>
      </Story.Section>
      <Story.Section title="Accent">
        <LoadingOverlay
          loading
          delayMs={0}
          accent="success"
          label="Loading repositories"
        >
          <RepositoryList count={2} />
        </LoadingOverlay>
      </Story.Section>
      <Story.Section title="Sized by className">
        <LoadingOverlay
          loading
          delayMs={0}
          label="Loading storage"
          className="h-[240px] w-[320px]"
        >
          <Box className="surface grow">
            <UsageLines />
          </Box>
        </LoadingOverlay>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getAllByRole("status").map((status) => status.textContent),
    ).toContain("Loading storage");

    // The snapshot shows the ring under way.
    await waitFor(
      async () => {
        const circles = canvasElement.querySelectorAll(
          "circle[stroke-dasharray]",
        );
        const offsets = [...circles].map(
          (circle) =>
            Number(circle.getAttribute("stroke-dashoffset")) /
            Number(circle.getAttribute("stroke-dasharray")),
        );
        await expect(offsets.filter((ratio) => ratio < 0.5)).toHaveLength(14);
      },
      { timeout: 4000 },
    );
  },
};

export const LoadingOverlayTestsStory: ThisStory = {
  name: "LoadingOverlay Tests",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  render: () => <FilterableList loadMs={1200} />,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole<HTMLInputElement>("textbox", {
      name: "Filter",
    });
    const row = canvas.getByRole("button", { name: "alouette" });
    const status = canvas.getByRole("status");
    const region = field.closest("[aria-busy]");
    if (!region) throw new Error("expected the region");

    await step("stays usable during the delay", async () => {
      await expect(region).toHaveAttribute("aria-busy", "false");
      await userEvent.type(field, "a");
      await expect(region).toHaveAttribute("aria-busy", "true");
      await expect(status).toBeEmptyDOMElement();
      await expect(isInert(row)).toBe(false);
      await expect(field).toHaveFocus();
    });

    await step("then turns inert and holds the focus", async () => {
      await waitFor(() => expect(status).toHaveTextContent("Loading repo"));
      await expect(status.closest("[aria-busy]")).toBeNull();
      await expect(isInert(row)).toBe(true);
      await expect(region).toHaveFocus();
      row.focus();
      await expect(region).toHaveFocus();
      const { left, top, width, height } = row.getBoundingClientRect();
      const target = document.elementFromPoint(
        left + width / 2,
        top + height / 2,
      );
      await expect(row.contains(target)).toBe(false);
    });

    await step("gives the focus and the content back", async () => {
      await waitFor(() => expect(isInert(row)).toBe(false), { timeout: 2000 });
      await expect(field).toHaveFocus();
      await expect(field).toHaveValue("a");
      await expect(region).not.toHaveAttribute("tabindex");
      await expect(region).toHaveAttribute("aria-busy", "false");
      await expect(status).toBeEmptyDOMElement();
      await userEvent.click(row);
      await expect(canvas.getByText("Presses: 1")).toBeVisible();
    });

    await step("leaves alone a focus moved outside meanwhile", async () => {
      await userEvent.type(field, "l");
      await waitFor(() => expect(region).toHaveFocus());
      const outside = canvas.getByRole("button", { name: "Outside" });
      await userEvent.click(outside);
      await waitFor(() => expect(isInert(row)).toBe(false), { timeout: 2000 });
      await expect(outside).toHaveFocus();
    });
  },
};

export const LoadingOverlayTimingTestsStory: ThisStory = {
  name: "LoadingOverlay Timing Tests",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  render: () => (
    <View className="gap-m">
      <FilterableList loadMs={20} delayMs={400} />
      <FilterableList loadMs={250} delayMs={50} minDurationMs={800} />
    </View>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const [quickField, field] = canvas.getAllByRole("textbox", {
      name: "Filter",
    });
    const [quickStatus, status] = canvas.getAllByRole("status");
    if (!quickField || !field || !quickStatus || !status) {
      throw new Error("expected two lists");
    }

    await step("shows nothing for a load shorter than the delay", async () => {
      const onStatusChange = fn();
      const observer = new MutationObserver(onStatusChange);
      observer.observe(quickStatus, { childList: true, subtree: true });
      await userEvent.type(quickField, "a");
      await new Promise((resolve) => {
        setTimeout(resolve, 600);
      });
      observer.disconnect();
      await expect(onStatusChange).not.toHaveBeenCalled();
      await expect(quickField).toHaveFocus();
    });

    await step("stays busy for the minimum duration", async () => {
      await userEvent.type(field, "a");
      await waitFor(() => expect(status).not.toBeEmptyDOMElement());
      const shownAt = performance.now();
      await waitFor(() => expect(status).toBeEmptyDOMElement(), {
        timeout: 2000,
      });
      // The polling of `waitFor` sees the start up to 50ms late.
      await expect(performance.now() - shownAt).toBeGreaterThan(700);
    });
  },
};

export const LoadingOverlayScrolledTestsStory: ThisStory = {
  name: "LoadingOverlay Scrolled Tests",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  render: () => (
    <View className="h-[320px]">
      <ScrollView aria-label="Repositories" role="region">
        <LoadingOverlay loading delayMs={0} label="Loading repositories">
          <RepositoryList count={20} />
        </LoadingOverlay>
      </ScrollView>
    </View>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const scroller = canvas.getByRole("region", { name: "Repositories" });
    const ring = scroller.querySelector('[role="progressbar"]');
    if (!ring) throw new Error("expected the ring");
    const ringTop = (): number =>
      ring.getBoundingClientRect().top - scroller.getBoundingClientRect().top;

    const topAtRest = ringTop();
    await expect(topAtRest).toBeGreaterThan(0);
    await expect(topAtRest).toBeLessThan(240);
    scroller.scrollTop = 400;
    await expect(scroller.scrollTop).toBe(400);
    await expect(Math.abs(ringTop() - topAtRest)).toBeLessThan(1);
  },
};
