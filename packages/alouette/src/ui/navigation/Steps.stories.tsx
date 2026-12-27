import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CreditCardRegularIcon } from "alouette-icons/phosphor-icons/CreditCard";
import { PackageRegularIcon } from "alouette-icons/phosphor-icons/Package";
import { ReceiptRegularIcon } from "alouette-icons/phosphor-icons/Receipt";
import { TruckRegularIcon } from "alouette-icons/phosphor-icons/Truck";
import { type ReactNode, useState } from "react";
import { controlHeightsPx } from "../../controlSizes";
import { Box } from "../containers/Box";
import { DensityScope } from "../containers/DensityScope";
import { View } from "../primitives/View";
import { Story, accentsWithoutNeutral } from "../story-components/Story";
import { Step } from "./Step";
import { Steps, type StepsProps } from "./Steps";

type ThisStory = StoryObj<typeof Steps>;

export default {
  title: "alouette/Navigation/Steps",
  component: Steps,
  parameters: {
    componentSubtitle:
      "Where the user is in a sequence: a checkout, an onboarding, a form in several steps. The current value places every Step, which is completed before it and upcoming after it.",
  },
  argTypes: {
    orientation: {
      control: "inline-radio",
      options: ["horizontal", "vertical"],
    },
    accent: { control: "select", options: accentsWithoutNeutral },
    "aria-label": {
      control: "text",
      table: { defaultValue: { summary: "Progress" } },
    },
    onValueChange: { control: false },
    positionLabel: { control: false },
    statusLabel: { control: false },
  },
} satisfies Meta<typeof Steps>;

export const StepsPreviewStory: ThisStory = {
  name: "Steps Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  render: (args) => (
    <Steps defaultValue="payment" {...args}>
      <Step value="cart" title="Cart" />
      <Step value="shipping" title="Shipping" />
      <Step value="payment" title="Payment" />
      <Step value="review" title="Review" />
    </Steps>
  ),
};

type CheckoutProps = Omit<StepsProps, "children">;

function Checkout(props: CheckoutProps): ReactNode {
  return (
    <Steps {...props}>
      <Step value="cart" title="Cart" />
      <Step value="shipping" title="Shipping" />
      <Step value="payment" title="Payment" />
      <Step value="review" title="Review" />
    </Steps>
  );
}

function DescribedCheckout(props: CheckoutProps): ReactNode {
  return (
    <Steps {...props}>
      <Step value="cart" title="Cart" description="3 items" />
      <Step value="shipping" title="Shipping" description="Home delivery" />
      <Step value="payment" title="Payment" description="Card or transfer" />
      <Step value="review" title="Review" description="Check your order" />
    </Steps>
  );
}

function FinishedCheckout(props: CheckoutProps): ReactNode {
  return (
    <Steps value="review" {...props}>
      <Step value="cart" title="Cart" />
      <Step value="shipping" title="Shipping" />
      <Step value="payment" title="Payment" />
      <Step value="review" title="Review" status="completed" />
    </Steps>
  );
}

function IconCheckout(props: CheckoutProps): ReactNode {
  return (
    <Steps value="shipping" {...props}>
      <Step value="cart" title="Cart" icon={<PackageRegularIcon />} />
      <Step value="shipping" title="Shipping" icon={<TruckRegularIcon />} />
      <Step value="payment" title="Payment" icon={<CreditCardRegularIcon />} />
      <Step value="review" title="Review" icon={<ReceiptRegularIcon />} />
    </Steps>
  );
}

function ErrorCheckout(props: CheckoutProps): ReactNode {
  return (
    <Steps value="payment" {...props}>
      <Step value="cart" title="Cart" />
      <Step
        value="shipping"
        title="Shipping"
        status="error"
        description="The postcode is missing"
      />
      <Step value="payment" title="Payment" />
      <Step value="review" title="Review" />
    </Steps>
  );
}

function CurrentErrorCheckout(props: CheckoutProps): ReactNode {
  return (
    <Steps value="payment" {...props}>
      <Step value="cart" title="Cart" />
      <Step value="shipping" title="Shipping" />
      <Step
        value="payment"
        title="Payment"
        status="error"
        description="The card was declined"
      />
      <Step value="review" title="Review" />
    </Steps>
  );
}

function LongTitles(props: CheckoutProps): ReactNode {
  return (
    <Steps value="authorization" {...props}>
      <Step
        value="organization"
        title="Organization identification"
        description="Legal name, registration number and address of the head office"
      />
      <Step
        value="authorization"
        title="Authorization of the legal representative"
        description="A signed document, or an electronic signature"
      />
      <Step value="confirmation" title="Confirmation" />
    </Steps>
  );
}

function ManySteps(props: CheckoutProps): ReactNode {
  return (
    <Steps value="roles" {...props}>
      <Step value="account" title="Account" />
      <Step value="organization" title="Organization" />
      <Step value="members" title="Members" />
      <Step value="roles" title="Roles" />
      <Step value="integrations" title="Integrations" />
      <Step value="notifications" title="Notifications" />
      <Step value="billing" title="Billing" />
      <Step value="summary" title="Summary" />
    </Steps>
  );
}

interface NavigableCheckoutProps extends Omit<CheckoutProps, "value"> {
  initialStep?: string;
}

/** The user goes back to a completed step; the ones ahead are disabled. */
function NavigableCheckout({
  initialStep = "payment",
  onValueChange,
  ...props
}: NavigableCheckoutProps): ReactNode {
  const [step, setStep] = useState(initialStep);
  const atCart = step === "cart";
  const atShipping = step === "shipping";
  const atPayment = step === "payment";
  return (
    <Steps
      {...props}
      value={step}
      onValueChange={(next) => {
        setStep(next);
        onValueChange?.(next);
      }}
    >
      <Step value="cart" title="Cart" />
      <Step value="shipping" title="Shipping" disabled={atCart} />
      <Step value="payment" title="Payment" disabled={atCart || atShipping} />
      <Step
        value="review"
        title="Review"
        disabled={atCart || atShipping || atPayment}
      />
    </Steps>
  );
}

/** Back on the first step, with the two after it already filled in. */
function RevisitedCheckout(props: CheckoutProps): ReactNode {
  return (
    <Steps defaultValue="cart" onValueChange={fn()} {...props}>
      <Step value="cart" title="Cart" status="completed" />
      <Step value="shipping" title="Shipping" status="completed" />
      <Step
        value="payment"
        title="Payment"
        status="error"
        description="The card was declined"
      />
      <Step disabled value="review" title="Review" />
    </Steps>
  );
}

export const StepsVariantsStory: ThisStory = {
  name: "Steps Variants",
  render: () => (
    <Story>
      <Story.Section title="Horizontal">
        <Checkout value="cart" aria-label="First step" />
        <Checkout value="payment" aria-label="Third step" />
        <FinishedCheckout aria-label="Finished" />
        <Checkout aria-label="Not started" />
      </Story.Section>

      <Story.Section title="Vertical">
        <View className="flex-row flex-wrap gap-xl">
          <Checkout
            orientation="vertical"
            value="payment"
            aria-label="Vertical"
          />
          <DescribedCheckout
            orientation="vertical"
            value="payment"
            aria-label="Vertical with descriptions"
          />
          <FinishedCheckout
            orientation="vertical"
            aria-label="Vertical finished"
          />
        </View>
      </Story.Section>

      <Story.Section title="Descriptions">
        <DescribedCheckout value="shipping" aria-label="Descriptions" />
      </Story.Section>

      <Story.Section title="Icons">
        <IconCheckout aria-label="Icons" />
        <IconCheckout orientation="vertical" aria-label="Vertical icons" />
      </Story.Section>

      <Story.Section title="Error">
        <ErrorCheckout aria-label="Passed step in error" />
        <CurrentErrorCheckout aria-label="Current step in error" />
        <View className="flex-row flex-wrap gap-xl">
          <ErrorCheckout
            orientation="vertical"
            aria-label="Vertical passed step in error"
          />
          <CurrentErrorCheckout
            orientation="vertical"
            aria-label="Vertical current step in error"
          />
        </View>
      </Story.Section>

      <Story.Section title="Navigable">
        <Checkout
          value="payment"
          aria-label="Every step"
          onValueChange={fn()}
        />
        <NavigableCheckout aria-label="Completed steps only" />
        <RevisitedCheckout aria-label="Back on the first step" />
        <View className="flex-row flex-wrap gap-xl">
          <Checkout
            orientation="vertical"
            value="payment"
            aria-label="Vertical every step"
            onValueChange={fn()}
          />
          <NavigableCheckout
            orientation="vertical"
            aria-label="Vertical completed steps only"
          />
        </View>
      </Story.Section>

      <Story.Section title="Long titles">
        <View className="w-full max-w-[560px]">
          <LongTitles aria-label="Long titles" />
        </View>
        <View className="w-full max-w-[320px]">
          <LongTitles
            orientation="vertical"
            aria-label="Vertical long titles"
          />
        </View>
      </Story.Section>

      <Story.Section title="Many steps">
        <ManySteps aria-label="Many steps" />
      </Story.Section>

      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <NavigableCheckout aria-label="Compact" />
          <DescribedCheckout
            orientation="vertical"
            value="payment"
            aria-label="Vertical compact"
          />
        </DensityScope>
      </Story.Section>

      <Story.Section title="On a surface">
        <Box className="surface surface-md">
          <NavigableCheckout aria-label="On a surface" />
        </Box>
      </Story.Section>

      <Story.Section title="Accents">
        {accentsWithoutNeutral.map((accent) => (
          <Checkout
            key={accent}
            accent={accent}
            value="payment"
            aria-label={`Accent ${accent}`}
          />
        ))}
      </Story.Section>
    </Story>
  ),
};

/** 375px wide: the markers alone, the current step's title under them. */
export const StepsPhoneStory: ThisStory = {
  name: "Steps Phone",
  parameters: {
    viewport: {
      options: {
        phone: {
          name: "Phone (375px)",
          styles: { width: "375px", height: "667px" },
          type: "mobile",
        },
      },
    },
  },
  globals: { viewport: { value: "phone", isRotated: false } },
  render: () => (
    <Story>
      <Story.Section title="Progress">
        <Checkout value="shipping" aria-label="Phone progress" />
      </Story.Section>
      <Story.Section title="Description">
        <DescribedCheckout value="payment" aria-label="Phone description" />
      </Story.Section>
      <Story.Section title="Error">
        <CurrentErrorCheckout aria-label="Phone error" />
      </Story.Section>
      <Story.Section title="Navigable">
        <NavigableCheckout aria-label="Phone navigable" />
      </Story.Section>
      <Story.Section title="Long titles">
        <LongTitles aria-label="Phone long titles" />
      </Story.Section>
      <Story.Section title="Many steps">
        <ManySteps
          aria-label="Phone many steps"
          positionLabel={(position, total) => `${position} / ${total}`}
        />
      </Story.Section>
      <Story.Section title="Vertical">
        <DescribedCheckout
          orientation="vertical"
          value="payment"
          aria-label="Phone vertical"
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.clientWidth).toBe(375);
    const canvas = within(canvasElement);
    const [progress] = canvas.getAllByRole("list", { name: "Phone progress" });
    const [navigable] = canvas.getAllByRole("list", {
      name: "Phone navigable",
    });
    if (!progress || !navigable) throw new Error("Expected both lists");

    // The titles leave the row for the summary, and still name their step.
    await expect(progress.getBoundingClientRect().height).toBeLessThanOrEqual(
      44,
    );
    await expect(
      within(progress)
        .getAllByRole("listitem")
        .map((step) => step.textContent),
    ).toEqual([
      "Cart, completed",
      "2Shipping",
      "3Payment, upcoming",
      "4Review, upcoming",
    ]);
    await expect(canvas.getAllByText("Step 2 of 4")[0]).toBeVisible();

    for (const button of within(navigable).getAllByRole("button")) {
      const { width, height } = button.getBoundingClientRect();
      await expect(width).toBeGreaterThanOrEqual(44);
      await expect(height).toBeGreaterThanOrEqual(controlHeightsPx.compact.md);
    }
  },
};

const onNavigate = fn();

export const StepsTestsStory: ThisStory = {
  name: "Steps Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Display">
        <DescribedCheckout value="shipping" aria-label="Display" />
        <CurrentErrorCheckout
          aria-label="Translated"
          statusLabel={(status) => `(${status})`}
        />
        <Steps value="done" aria-label="Conditional">
          <Step value="start" title="Start" />
          {undefined}
          {false}
          <Step value="done" title="Done" />
        </Steps>
      </Story.Section>
      <Story.Section title="Navigable">
        <NavigableCheckout aria-label="Navigable" onValueChange={onNavigate} />
        <Steps
          defaultValue="a"
          orientation="vertical"
          aria-label="Uncontrolled"
          onValueChange={fn()}
        >
          <Step value="a" title="A" />
          <Step value="b" title="B" status="error" description="Missing" />
        </Steps>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, globals }) => {
    onNavigate.mockClear();
    const canvas = within(canvasElement);
    const list = (name: string): ReturnType<typeof within> =>
      within(canvas.getByRole("list", { name }));
    const controlHeight =
      controlHeightsPx[
        globals.density === "compact" ? "compact" : "comfortable"
      ].md;

    await waitFor(() =>
      expect(list("Display").getAllByRole("listitem")).toHaveLength(4),
    );

    // Display-only: a list, its current item marked, the other statuses in text.
    const display = list("Display");
    const [cart, shipping, payment] = display.getAllByRole("listitem");
    await expect(cart).toHaveTextContent("Cart, completed");
    await expect(cart).not.toHaveAttribute("aria-current");
    await expect(shipping).toHaveAttribute("aria-current", "step");
    await expect(payment).toHaveTextContent("Payment, upcoming");
    await expect(display.queryByRole("button")).toBeNull();

    // A step in error stays the current one, and its status is translatable.
    const inError = list("Translated").getAllByRole("listitem")[2];
    await expect(inError).toHaveAttribute("aria-current", "step");
    await expect(inError).toHaveTextContent("Payment, (error)");

    // An absent step takes no position.
    const conditional = list("Conditional").getAllByRole("listitem");
    await expect(conditional).toHaveLength(2);
    await expect(conditional[1]).toHaveAttribute("aria-current", "step");
    await expect(conditional[1]).toHaveTextContent("2Done");

    // Navigable: the steps behind and the current one are buttons.
    const navigable = list("Navigable");
    const buttons = navigable.getAllByRole("button");
    await expect(
      buttons.map((button: HTMLElement) => button.getAttribute("aria-label")),
    ).toEqual(["Cart, completed", "Shipping, completed", "Payment"]);
    await expect(buttons[2]).toHaveAttribute("aria-current", "step");
    for (const button of buttons) {
      await expect(
        button.getBoundingClientRect().height,
      ).toBeGreaterThanOrEqual(controlHeight);
    }

    // A disabled step is plain content.
    const review = navigable.getByText("Review", { exact: false });
    await userEvent.click(review);
    await expect(onNavigate).not.toHaveBeenCalled();

    await userEvent.click(
      navigable.getByRole("button", { name: "Shipping, completed" }),
    );
    await expect(onNavigate).toHaveBeenCalledExactlyOnceWith("shipping");
    const shippingButton = navigable.getByRole("button", { name: "Shipping" });
    await expect(shippingButton).toHaveAttribute("aria-current", "step");
    await expect(shippingButton).toHaveFocus();

    // Pressing the current step again changes nothing.
    await userEvent.click(shippingButton);
    await expect(onNavigate).toHaveBeenCalledOnce();

    // Keyboard: each step is its own Tab stop, and the marker shows the focus.
    await userEvent.tab({ shift: true });
    const cartButton = navigable.getByRole("button", {
      name: "Cart, completed",
    });
    await expect(cartButton).toHaveFocus();
    await expect(getComputedStyle(cartButton).outlineWidth).toBe("0px");
    const marker = cartButton.firstElementChild?.firstElementChild;
    if (!marker) throw new Error("Expected a marker");
    await expect(getComputedStyle(marker).outlineWidth).toBe("2px");
    await userEvent.keyboard("{Enter}");
    await expect(onNavigate).toHaveBeenLastCalledWith("cart");
    await expect(navigable.getByRole("button", { name: "Cart" })).toHaveFocus();

    // Uncontrolled, with Space: the group moves its own value, and the name of
    // a step in error carries what is wrong.
    const uncontrolled = list("Uncontrolled");
    uncontrolled.getByRole("button", { name: "A" }).focus();
    await userEvent.tab();
    await userEvent.keyboard(" ");
    await waitFor(() =>
      expect(
        uncontrolled.getByRole("button", { name: "B, error, Missing" }),
      ).toHaveAttribute("aria-current", "step"),
    );
  },
};
