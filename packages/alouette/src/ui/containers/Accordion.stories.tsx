import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CreditCardRegularIcon } from "alouette-icons/phosphor-icons/CreditCard";
import { PackageRegularIcon } from "alouette-icons/phosphor-icons/Package";
import { ShieldCheckRegularIcon } from "alouette-icons/phosphor-icons/ShieldCheck";
import { type ReactNode, useState } from "react";
import { ReducedMotionContext } from "../../core/ReducedMotionContext";
import { Button } from "../actions/Button";
import { Code } from "../data/Code";
import { InputText } from "../inputs/InputText";
import { Paragraph, Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { Accordion } from "./Accordion";
import { AccordionItem } from "./AccordionItem";
import { Box } from "./Box";

type ThisStory = StoryObj<typeof Accordion>;

function DeliveryItem(): ReactNode {
  return (
    <AccordionItem value="delivery" title="Delivery">
      <Paragraph>Orders placed before noon ship the same day.</Paragraph>
    </AccordionItem>
  );
}

function ReturnsItem(): ReactNode {
  return (
    <AccordionItem value="returns" title="Returns">
      <Paragraph>
        Send an item back within 30 days. The refund reaches your account three
        to five days after we receive it.
      </Paragraph>
    </AccordionItem>
  );
}

interface WarrantyItemProps {
  disabled?: boolean;
}

function WarrantyItem({ disabled }: WarrantyItemProps): ReactNode {
  return (
    <AccordionItem value="warranty" title="Warranty" disabled={disabled}>
      <Paragraph>Every product is covered for two years.</Paragraph>
    </AccordionItem>
  );
}

function ControlledAccordion(): ReactNode {
  const [value, setValue] = useState<string | null>(null);
  return (
    <View className="gap-xs">
      <Button
        accent="neutral"
        text="Show returns"
        onPress={() => {
          setValue("returns");
        }}
      />
      <Accordion collapsible value={value} onValueChange={setValue}>
        <DeliveryItem />
        <ReturnsItem />
      </Accordion>
    </View>
  );
}

// Every story renders a light and a dark copy: scoped to the first section
// with this title, the light one.
function getSection(canvasElement: HTMLElement, title: string) {
  const heading = within(canvasElement).getAllByText(title)[0]!;
  return within(heading.parentElement!);
}

export default {
  title: "alouette/Containers/Accordion",
  component: Accordion,
  parameters: {
    componentSubtitle:
      "A card of titled sections the user expands one at a time, or several at once.",
  },
} satisfies Meta<typeof Accordion>;

export const AccordionPreviewStory: ThisStory = {
  name: "Accordion Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    collapsible: true,
    defaultValue: "delivery",
    onValueChange: fn(),
    children: (
      <>
        <DeliveryItem />
        <ReturnsItem />
        <WarrantyItem />
      </>
    ),
  },
};

export const AccordionVariantsStory: ThisStory = {
  name: "Accordion Variants",
  render: () => (
    <Story>
      <Story.Section title="Single">
        <Accordion defaultValue="returns">
          <DeliveryItem />
          <ReturnsItem />
          <WarrantyItem />
        </Accordion>
      </Story.Section>
      <Story.Section title="Single, collapsible">
        <Accordion collapsible>
          <DeliveryItem />
          <ReturnsItem />
          <WarrantyItem />
        </Accordion>
      </Story.Section>
      <Story.Section title="Multiple">
        <Accordion type="multiple" defaultValues={["delivery", "returns"]}>
          <DeliveryItem />
          <ReturnsItem />
          <WarrantyItem />
        </Accordion>
      </Story.Section>
      <Story.Section title="Disabled item">
        <Accordion collapsible>
          <DeliveryItem />
          <WarrantyItem disabled />
          <ReturnsItem />
        </Accordion>
      </Story.Section>
      <Story.Section title="Disabled">
        <Accordion disabled defaultValue="delivery">
          <DeliveryItem />
          <ReturnsItem />
        </Accordion>
      </Story.Section>
      <Story.Section title="With icons">
        <Accordion collapsible defaultValue="payment">
          <AccordionItem
            value="payment"
            title="Payment"
            icon={<CreditCardRegularIcon />}
          >
            <Paragraph>Your card is charged when the order ships.</Paragraph>
          </AccordionItem>
          <AccordionItem
            value="packaging"
            title="Packaging"
            icon={<PackageRegularIcon />}
          >
            <Paragraph>Boxes are made of recycled cardboard.</Paragraph>
          </AccordionItem>
          <AccordionItem
            disabled
            value="insurance"
            title="Insurance"
            icon={<ShieldCheckRegularIcon />}
          >
            <Paragraph>Parcels are insured up to their value.</Paragraph>
          </AccordionItem>
        </Accordion>
      </Story.Section>
      <Story.Section title="Long titles in a narrow frame">
        <View className="w-[320px]">
          <Accordion collapsible defaultValue="customs">
            <AccordionItem
              value="customs"
              title="Who pays the customs duties when an order ships outside the European Union?"
              icon={<PackageRegularIcon />}
            >
              <Paragraph>
                You do, on delivery. The carrier collects them.
              </Paragraph>
            </AccordionItem>
            <AccordionItem
              value="config"
              title={
                <>
                  How is <Code>parseConfig</Code> called when no option is set?
                </>
              }
            >
              <Paragraph>With an empty object.</Paragraph>
            </AccordionItem>
          </Accordion>
        </View>
      </Story.Section>
      <Story.Section title="Rich content">
        <Accordion collapsible defaultValue="address">
          <AccordionItem value="address" title="Delivery address">
            <View className="gap-sm">
              <InputText aria-label="Street" defaultValue="12 rue des Lilas" />
              <InputText aria-label="City" defaultValue="Nantes" />
              <Button className="self-start" text="Save" onPress={fn()} />
            </View>
          </AccordionItem>
          <AccordionItem value="parcels" title="Parcels">
            <View className="gap-xs">
              <Box className="surface-flat surface-sm">
                <Text className="font-body-bold text-sm">Parcel 1</Text>
                <Text className="text-sm text-muted">Delivered</Text>
              </Box>
              <Box className="surface-flat surface-sm">
                <Text className="font-body-bold text-sm">Parcel 2</Text>
                <Text className="text-sm text-muted">In transit</Text>
              </Box>
            </View>
          </AccordionItem>
        </Accordion>
      </Story.Section>
      <Story.Section title="Inside a surface">
        <Box className="surface">
          <Accordion
            collapsible
            defaultValue="delivery"
            className="surface-flat p-0"
          >
            <DeliveryItem />
            <ReturnsItem />
          </Accordion>
        </Box>
      </Story.Section>
      <Story.Section title="Controlled">
        <ControlledAccordion />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const single = getSection(canvasElement, "Single");
    const headers = single.getAllByRole("button");
    await expect(headers).toHaveLength(3);
    for (const header of headers) {
      await expect(
        header.getBoundingClientRect().height,
      ).toBeGreaterThanOrEqual(44);
    }

    // The header is the only child of a heading, and names its section.
    const heading = single.getByRole("heading", { name: "Returns", level: 3 });
    const returns = single.getByRole("button", { name: "Returns" });
    await expect(heading).toContainElement(returns);
    await expect(returns).toHaveAttribute("aria-expanded", "true");
    const region = single.getByRole("region", { name: "Returns" });
    await expect(
      canvasElement.ownerDocument.getElementById(
        returns.getAttribute("aria-controls")!,
      ),
    ).toContainElement(region);
    // Open from the first render: in place, not animating in on page load.
    await expect(getComputedStyle(region.parentElement!).animationName).toBe(
      "none",
    );

    // The content lines up with the title.
    await expect(
      single.getByText(/Send an item back/).getBoundingClientRect().left,
    ).toBeCloseTo(
      within(returns).getByText("Returns").getBoundingClientRect().left,
      0,
    );

    // A wrapped title keeps its glyphs on its first line.
    const narrow = getSection(canvasElement, "Long titles in a narrow frame");
    const customs = narrow.getByRole("button", { name: /customs duties/ });
    const customsTitle = within(customs).getByText(/customs duties/);
    await expect(customsTitle.getBoundingClientRect().height).toBeGreaterThan(
      44,
    );
    const caret = customs.querySelector("svg")!.getBoundingClientRect();
    await expect(
      caret.top + caret.height / 2 - customsTitle.getBoundingClientRect().top,
    ).toBeCloseTo(11, 0);
    await expect(customs.scrollWidth).toBeLessThanOrEqual(customs.clientWidth);
  },
};

const onValueChange = fn();

export const AccordionSingleTests: ThisStory = {
  parameters: { layout: "padded", chromatic: { disableSnapshot: true } },
  args: {
    defaultValue: "delivery",
    onValueChange,
    children: (
      <>
        <DeliveryItem />
        <WarrantyItem disabled />
        <ReturnsItem />
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    onValueChange.mockClear();
    const canvas = within(canvasElement);
    const delivery = canvas.getByRole("button", { name: "Delivery" });
    const returns = canvas.getByRole("button", { name: "Returns" });
    const warranty = canvas.getByRole("button", { name: "Warranty" });

    // The expanded item cannot be collapsed: its header says so, keeps the
    // focus and its look, and a press does nothing.
    await expect(delivery).toHaveAttribute("aria-disabled", "true");
    await expect(getComputedStyle(delivery).opacity).toBe("1");
    await userEvent.tab();
    await expect(delivery).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.click(delivery);
    await expect(delivery).toHaveAttribute("aria-expanded", "true");
    await expect(onValueChange).not.toHaveBeenCalled();

    // Each header is a Tab stop, past the disabled one.
    await userEvent.tab();
    await expect(returns).toHaveFocus();
    await expect(getComputedStyle(returns).outlineWidth).toBe("2px");
    await userEvent.keyboard(" ");
    await expect(onValueChange).toHaveBeenCalledExactlyOnceWith("returns");
    await expect(returns).toHaveAttribute("aria-expanded", "true");
    await expect(returns).toHaveAttribute("aria-disabled", "true");
    await expect(returns).toHaveFocus();
    await expect(delivery).toHaveAttribute("aria-expanded", "false");
    await expect(delivery).not.toHaveAttribute("aria-disabled", "true");
    await waitFor(async () => {
      await expect(
        canvas.queryByRole("region", { name: "Delivery" }),
      ).not.toBeInTheDocument();
    });
    await expect(
      canvas.getByRole("region", { name: "Returns" }),
    ).toBeInTheDocument();

    await expect(warranty).toBeDisabled();
    await expect(warranty).toHaveAttribute("aria-expanded", "false");
  },
};

export const AccordionCollapsibleTests: ThisStory = {
  parameters: { layout: "padded", chromatic: { disableSnapshot: true } },
  // Reduced motion: the content comes and goes at once.
  render: () => (
    <ReducedMotionContext value>
      <ControlledAccordion />
    </ReducedMotionContext>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const returns = canvas.getByRole("button", { name: "Returns" });
    await expect(canvas.queryByRole("region")).not.toBeInTheDocument();

    await userEvent.click(canvas.getByRole("button", { name: "Show returns" }));
    await expect(returns).toHaveAttribute("aria-expanded", "true");
    const region = canvas.getByRole("region", { name: "Returns" });
    await expect(getComputedStyle(region.parentElement!).animationName).toBe(
      "none",
    );

    await expect(returns).not.toHaveAttribute("aria-disabled", "true");
    await userEvent.click(returns);
    await expect(returns).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByRole("region")).not.toBeInTheDocument();
  },
};

const onValuesChange = fn();

export const AccordionMultipleTests: ThisStory = {
  parameters: { layout: "padded", chromatic: { disableSnapshot: true } },
  args: {
    type: "multiple",
    defaultValues: ["delivery"],
    onValuesChange,
    children: (
      <>
        <DeliveryItem />
        <ReturnsItem />
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    onValuesChange.mockClear();
    const canvas = within(canvasElement);
    const delivery = canvas.getByRole("button", { name: "Delivery" });
    const returns = canvas.getByRole("button", { name: "Returns" });

    await userEvent.click(returns);
    await expect(onValuesChange).toHaveBeenLastCalledWith([
      "delivery",
      "returns",
    ]);
    await expect(delivery).toHaveAttribute("aria-expanded", "true");
    await expect(returns).toHaveAttribute("aria-expanded", "true");

    await userEvent.click(delivery);
    await expect(onValuesChange).toHaveBeenLastCalledWith(["returns"]);
    await expect(delivery).toHaveAttribute("aria-expanded", "false");
    await expect(returns).toHaveAttribute("aria-expanded", "true");
  },
};
