import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ArrowLeftDuotoneIcon,
  ArrowLeftRegularIcon,
} from "alouette-icons/phosphor-icons/ArrowLeft";
import { type ReactNode, useState } from "react";
import { AccentScope } from "../containers/AccentScope";
import { DensityScope } from "../containers/DensityScope";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story, neutralAndAccents } from "../story-components/Story";
import { StoryGrid, stateTitle } from "../story-components/StoryGrid";
import { transparentColor } from "../story-components/transparentColor";
import {
  Button,
  type ButtonProps,
  ExternalLinkButton,
  InternalLinkButton,
} from "./Button";

type ThisStory = StoryObj<typeof Button>;

export default {
  title: "alouette/Actions/Button",
  component: Button,
  parameters: {
    componentSubtitle:
      "A versatile button component that combines text and optional icons into a unified interactive element",
    docs: {
      description: {
        component: `### Variants
- \`variant\`: tonal | filled | outlined | soft
- \`size\`: sm (38px) | md (44px) | lg (52px) — 32 / 36 / 44px in a compact \`DensityScope\`. \`lg\` is the prominent call to action of a landing page or a hero, not a size for an action among others
- \`accent\`: brand | danger | info | success | warning | neutral — unset, the accent of the nearest accent scope, brand outside one

\`tonal\` (default) is a ground lighter than the page, lifted by a shadow, whose ink carries the accent. \`filled\` is the accent's own flat fill under white ink, for the one action that must dominate.

The secondary action beside a primary one is \`accent="neutral" variant="soft"\`: a neutral text button, with no ground to compete with the primary. \`accent="neutral"\` alone is the neutral tonal button — the same material on the neutral tokens — for a lone action that must not carry the accent.

### Usage
~~~tsx
<Button text="Save" icon={<CheckIcon />} />

{/* the secondary action of a confirmation */}
<Button accent="neutral" variant="soft" text="Cancel" />
~~~

### Active icon
\`activeIcon\` replaces \`icon\` while the button is hovered, focused or pressed — a duotone twin is the usual pick. It is optional: with \`icon\` alone the glyph keeps one weight in every state.
~~~tsx
<Button
  text="Back"
  icon={<ArrowLeftRegularIcon />}
  activeIcon={<ArrowLeftDuotoneIcon />}
/>
~~~`,
      },
    },
  },
} satisfies Meta<typeof Button>;

export const PreviewButtonStory: ThisStory = {
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    text: "Example",
  },
  render: (args) => (
    <Button
      {...args}
      icon={<ArrowLeftRegularIcon />}
      activeIcon={<ArrowLeftDuotoneIcon />}
    />
  ),
};

interface BackButtonProps {
  forceStyle?: ButtonProps["forceStyle"];
  /** Renders `icon` alone, so the glyph keeps one weight in every state. */
  withoutActiveIcon?: boolean;
}

function BackButton({
  forceStyle,
  withoutActiveIcon,
}: BackButtonProps): ReactNode {
  return (
    <Button
      forceStyle={forceStyle}
      icon={<ArrowLeftRegularIcon />}
      activeIcon={withoutActiveIcon ? undefined : <ArrowLeftDuotoneIcon />}
      text="Back"
    />
  );
}

function IconWeightRow({
  withoutActiveIcon,
}: Pick<BackButtonProps, "withoutActiveIcon">): ReactNode {
  return (
    <StoryGrid.Row flexWrap>
      <StoryGrid.Col title="Default">
        <BackButton withoutActiveIcon={withoutActiveIcon} />
      </StoryGrid.Col>
      <StoryGrid.Col title="hover">
        <BackButton forceStyle="hover" withoutActiveIcon={withoutActiveIcon} />
      </StoryGrid.Col>
      <StoryGrid.Col title="focus-visible">
        <BackButton forceStyle="focus" withoutActiveIcon={withoutActiveIcon} />
      </StoryGrid.Col>
      <StoryGrid.Col title="press">
        <BackButton forceStyle="press" withoutActiveIcon={withoutActiveIcon} />
      </StoryGrid.Col>
    </StoryGrid.Row>
  );
}

function SizesRow(): ReactNode {
  return (
    <StoryGrid.Row flexWrap>
      {(["sm", "md", "lg"] as const).map((size) => (
        <StoryGrid.Col key={size} title={size}>
          <View className="gap-xs">
            <Button
              variant="tonal"
              size={size}
              icon={<ArrowLeftRegularIcon />}
              activeIcon={<ArrowLeftDuotoneIcon />}
              text={size}
            />
            <Button size={size} state="loading" text="loading" />
            <Button size={size} state="success" text="success" />
          </View>
        </StoryGrid.Col>
      ))}
    </StoryGrid.Row>
  );
}

function InheritedAccentRow(): ReactNode {
  return (
    <StoryGrid.Row flexWrap>
      <StoryGrid.Col title="No scope">
        <Button text="Default" />
      </StoryGrid.Col>
      <StoryGrid.Col title="accent=danger">
        <Button accent="danger" text="Explicit danger" />
      </StoryGrid.Col>
      <StoryGrid.Col title="AccentScope danger">
        <AccentScope accent="danger">
          <Button text="Inherited danger" />
        </AccentScope>
      </StoryGrid.Col>
      <StoryGrid.Col title="AccentScope danger, accent=info">
        <AccentScope accent="danger">
          <Button accent="info" text="Overridden info" />
        </AccentScope>
      </StoryGrid.Col>
    </StoryGrid.Row>
  );
}

export const Variants: ThisStory = {
  render: () => (
    <Story>
      <Story.Section withSurface title="Sizes">
        <Story.SubSection title="comfortable density">
          <SizesRow />
        </Story.SubSection>
        <Story.SubSection title="compact density">
          <DensityScope density="compact">
            <SizesRow />
          </DensityScope>
        </Story.SubSection>
      </Story.Section>

      <Story.Section withSurface title="Variants">
        {neutralAndAccents.map((accent) => (
          <Story.SubSection key={accent} title={accent}>
            <StoryGrid.Row flexWrap>
              {(
                [undefined, "hover", "focus", "press", "disabled"] as const
              ).map((state) => (
                <StoryGrid.Col
                  key={state ?? "default"}
                  title={stateTitle(state)}
                >
                  <View className="gap-xs p-xxs">
                    {(["tonal", "filled", "outlined", "soft"] as const).map(
                      (variant) => (
                        <Button
                          key={variant}
                          accent={accent}
                          disabled={state === "disabled"}
                          variant={variant}
                          forceStyle={state === "disabled" ? undefined : state}
                          icon={<ArrowLeftRegularIcon />}
                          activeIcon={<ArrowLeftDuotoneIcon />}
                          text={variant}
                          className="justify-between"
                        />
                      ),
                    )}
                  </View>
                </StoryGrid.Col>
              ))}
            </StoryGrid.Row>
          </Story.SubSection>
        ))}
      </Story.Section>

      <Story.Section withSurface title="Inherited accent">
        <InheritedAccentRow />
      </Story.Section>

      <Story.Section withSurface title="Icon weight">
        <Story.SubSection title="activeIcon">
          <IconWeightRow />
        </Story.SubSection>
        <Story.SubSection title="Without activeIcon">
          <IconWeightRow withoutActiveIcon />
        </Story.SubSection>
      </Story.Section>

      <Story.Section title="External Link Button">
        <ExternalLinkButton
          href="https://storybook.js.org/"
          text="Open Storybook"
        />
      </Story.Section>

      <Story.Section title="Internal Link Button">
        <View className="flex-row flex-wrap gap-m">
          <InternalLinkButton href="/settings" text="Settings" />
          <InternalLinkButton disabled href="/settings" text="Disabled" />
        </View>
      </Story.Section>

      <Story.Section title="States">
        <Story.SubSection title="Loading">
          <StoryGrid.Row flexWrap>
            {(["tonal", "filled", "outlined", "soft"] as const).map(
              (variant) => (
                <Button
                  key={variant}
                  state="loading"
                  variant={variant}
                  icon={<ArrowLeftRegularIcon />}
                  text={variant}
                />
              ),
            )}
          </StoryGrid.Row>
        </Story.SubSection>

        <Story.SubSection title="Failed">
          <StoryGrid.Row flexWrap>
            {(["tonal", "filled", "outlined", "soft"] as const).map(
              (variant) => (
                <Button
                  key={variant}
                  state="failed"
                  variant={variant}
                  icon={<ArrowLeftRegularIcon />}
                  text={variant}
                />
              ),
            )}
          </StoryGrid.Row>
        </Story.SubSection>

        <Story.SubSection title="Failed, on every accent">
          <StoryGrid.Row flexWrap>
            <Button state="failed" accent="danger" text="Danger" />
            <Button state="failed" accent="success" text="Success" />
            <Button state="failed" accent="neutral" text="Neutral" />
            <Button
              state="failed"
              accent="danger"
              variant="filled"
              text="Danger"
            />
            <Button
              state="failed"
              accent="success"
              variant="filled"
              text="Success"
            />
            <Button
              state="failed"
              accent="neutral"
              variant="filled"
              text="Neutral"
            />
            <Button
              state="failed"
              size="sm"
              variant="filled"
              text="Small filled"
            />
          </StoryGrid.Row>
        </Story.SubSection>

        <Story.SubSection title="Success">
          <StoryGrid.Row flexWrap>
            {(["tonal", "filled", "outlined", "soft"] as const).map(
              (variant) => (
                <Button
                  key={variant}
                  state="success"
                  variant={variant}
                  icon={<ArrowLeftRegularIcon />}
                  text={variant}
                />
              ),
            )}
          </StoryGrid.Row>
        </Story.SubSection>

        <Story.SubSection title="No Icon">
          <Button text="Example" />
        </Story.SubSection>

        <Story.SubSection title="Disabled with a reason">
          <Button
            text="Archive"
            disabledReason="A deployment of this project is still running"
          />
        </Story.SubSection>

        <Story.SubSection title="Disabled reason on the left">
          <View className="flex-row justify-end">
            <Button
              text="Archive"
              tooltipSide="left"
              disabledReason="A deployment of this project is still running"
            />
          </View>
        </Story.SubSection>

        <Story.SubSection title="Very long text">
          <StoryGrid.Row flexWrap>
            {(["sm", "md", "lg"] as const).map((size) => (
              <StoryGrid.Col key={size} title={size}>
                <View className="gap-xs">
                  <Button
                    size={size}
                    icon={<ArrowLeftRegularIcon />}
                    text="Very very very very very very very very very very very very very very very very very very long text with icon"
                  />
                  <Button
                    size={size}
                    text="Very very very very very very very very very very very very very very very very very very long text without icon"
                  />
                </View>
              </StoryGrid.Col>
            ))}
          </StoryGrid.Row>
        </Story.SubSection>
      </Story.Section>
    </Story>
  ),
};

function ToggledReasonRow(): ReactNode {
  const [running, setRunning] = useState(true);
  return (
    <StoryGrid.Row>
      <Button
        text={running ? "Finish deployment" : "Start deployment"}
        onPress={() => {
          setRunning((wasRunning) => !wasRunning);
        }}
      />
      <Button
        text="Archive"
        disabledReason={
          running ? "A deployment of this project is still running" : null
        }
      />
    </StoryGrid.Row>
  );
}

export const DisabledReason: ThisStory = {
  render: () => (
    <Story noDarkMode>
      <Story.Section withSurface title="Disabled with a reason">
        <ToggledReasonRow />
      </Story.Section>
      <Story.Section withSurface title="With its own description">
        <View className="gap-xs">
          <Text id="delete-warning">Deleting cannot be undone.</Text>
          <Button
            text="Delete"
            aria-describedby="delete-warning"
            disabledReason="Archive the project first"
          />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const archive = canvas.getByRole("button", { name: "Archive" });

    await expect(archive).toHaveAttribute("aria-disabled", "true");
    await expect(archive).toHaveAccessibleDescription(
      "A deployment of this project is still running",
    );

    // A disabled `<button>` takes no focus: the reason shows on hover.
    await userEvent.hover(archive);
    await expect(
      await screen.findByRole("tooltip", { hidden: true }),
    ).toHaveTextContent("A deployment of this project is still running");
    await userEvent.unhover(archive);
    await waitFor(() =>
      expect(
        screen.queryByRole("tooltip", { hidden: true }),
      ).not.toBeInTheDocument(),
    );

    // The reason going away enables the same node, not a remounted one.
    await userEvent.click(
      canvas.getByRole("button", { name: "Finish deployment" }),
    );
    await expect(canvas.getByRole("button", { name: "Archive" })).toBe(archive);
    await expect(archive).not.toHaveAttribute("aria-disabled");
    await expect(archive).not.toHaveAccessibleDescription();

    await expect(
      canvas.getByRole("button", { name: "Delete" }),
    ).toHaveAccessibleDescription(
      "Deleting cannot be undone. Archive the project first",
    );
  },
};

export const InternalLinkButtonStory: ThisStory = {
  name: "Internal Link Button",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Enabled and disabled">
        <View className="flex-row flex-wrap gap-m">
          <InternalLinkButton href="/settings" text="Settings" />
          <InternalLinkButton disabled href="/billing" text="Billing" />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // A real anchor on web: cmd-click, middle-click, the target in the status bar.
    const settings = canvas.getByRole("link", { name: "Settings" });
    await expect(settings.tagName).toBe("A");
    await expect(settings).toHaveAttribute("href", "/settings");

    // A disabled Pressable never sees the press that would cancel the
    // navigation, so a disabled link drops its href.
    const billing = canvas.getByRole("link", { name: "Billing" });
    await expect(billing).toHaveAttribute("aria-disabled", "true");
    await expect(billing).not.toHaveAttribute("href");
  },
};

interface ButtonColors {
  ground: string;
  ink: string;
}

const buttonColorsOf = (button: HTMLElement, text: string): ButtonColors => ({
  ground: getComputedStyle(button).backgroundColor,
  ink: getComputedStyle(within(button).getByText(text)).color,
});

export const InheritedAccent: ThisStory = {
  render: () => (
    <Story noDarkMode>
      <Story.Section withSurface title="Inherited accent">
        <InheritedAccentRow />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const colorsOf = (name: string): ButtonColors =>
      buttonColorsOf(canvas.getByRole("button", { name }), name);

    const brand = colorsOf("Default");
    const danger = colorsOf("Explicit danger");
    await expect(danger.ink).not.toBe(brand.ink);
    await expect(colorsOf("Inherited danger")).toEqual(danger);

    const overridden = colorsOf("Overridden info");
    await expect(overridden.ink).not.toBe(danger.ink);
    await expect(overridden.ink).not.toBe(brand.ink);
  },
};

function ConfirmationFooter(): ReactNode {
  return (
    <StoryGrid.Row flexWrap>
      <Button accent="neutral" variant="soft" text="Cancel" />
      <Button text="Save" />
    </StoryGrid.Row>
  );
}

interface TonalPairProps {
  forceStyle?: ButtonProps["forceStyle"];
  disabled?: boolean;
}

function TonalPair({ forceStyle, disabled }: TonalPairProps): ReactNode {
  return (
    <StoryGrid.Row flexWrap>
      <Button
        accent="neutral"
        disabled={disabled}
        forceStyle={forceStyle}
        text="Neutral"
      />
      <Button disabled={disabled} forceStyle={forceStyle} text="Accented" />
    </StoryGrid.Row>
  );
}

const isAchromatic = (color: string): boolean =>
  new Set([...color.matchAll(/[\d.]+/g)].slice(0, 3).map(Number)).size === 1;

interface TonalGrounds {
  rest: string;
  hover: string;
  press: string;
  surface: string;
  screen: string;
}

const tonalGroundsOf = (element: HTMLElement): TonalGrounds => {
  const style = getComputedStyle(element);
  const token = (name: string): string => style.getPropertyValue(name).trim();
  return {
    rest: token("--color-interactive-tonal-pressable"),
    hover: token("--color-interactive-tonal-hover"),
    press: token("--color-interactive-tonal-active"),
    surface: token("--color-surface"),
    screen: token("--color-screen"),
  };
};

/**
 * `accent="neutral"` renders the tonal material on the grayscale palette:
 * the same ground, shadow and states a colored accent gets, with the sharp ink
 * where an accented button carries its hue. Beside a primary action, the
 * secondary one adds `variant="soft"`: a neutral text button.
 */
export const NeutralAccent: ThisStory = {
  render: () => (
    <Story noDarkMode>
      <Story.Section withSurface title="Confirmation footer">
        <ConfirmationFooter />
      </Story.Section>

      <Story.Section withSurface title="Tonal states">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="Default">
            <TonalPair />
          </StoryGrid.Col>
          <StoryGrid.Col title="hover">
            <TonalPair forceStyle="hover" />
          </StoryGrid.Col>
          <StoryGrid.Col title="focus-visible">
            <TonalPair forceStyle="focus" />
          </StoryGrid.Col>
          <StoryGrid.Col title="press">
            <TonalPair forceStyle="press" />
          </StoryGrid.Col>
          <StoryGrid.Col title="disabled">
            <TonalPair disabled />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section withSurface modeTheme="dark" title="Dark mode">
        <TonalPair />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // The secondary action of the pair is a text button: no ground, no shadow,
    // and achromatic ink.
    const cancel = canvas.getByRole("button", { name: "Cancel" });
    await expect(getComputedStyle(cancel).backgroundColor).toMatch(
      transparentColor,
    );
    await expect(getComputedStyle(cancel).boxShadow).toBe("none");
    await expect(
      isAchromatic(getComputedStyle(within(cancel).getByText("Cancel")).color),
    ).toBe(true);

    // The tonal pair repeats: first in light mode, last in dark mode.
    const neutrals = canvas.getAllByRole("button", { name: "Neutral" });
    const neutral = neutrals[0]!;
    const darkNeutral = neutrals.at(-1)!;
    const accented = canvas.getAllByRole("button", { name: "Accented" })[0]!;
    const neutralStyle = getComputedStyle(neutral);
    const accentedStyle = getComputedStyle(accented);

    // Same tonal material — a ground and the raised shadow, not the
    // borrowed page background an outlined button sits on.
    await expect(neutralStyle.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    await expect(neutralStyle.boxShadow).toBe(accentedStyle.boxShadow);
    await expect(neutralStyle.boxShadow).not.toBe("none");

    // The accent is the only difference, carried by the ground and the ink:
    // the neutral ones are achromatic, the accented ones are not.
    await expect(isAchromatic(neutralStyle.backgroundColor)).toBe(true);
    await expect(isAchromatic(accentedStyle.backgroundColor)).toBe(false);
    await expect(
      isAchromatic(
        getComputedStyle(within(neutral).getByText("Neutral")).color,
      ),
    ).toBe(true);
    await expect(
      isAchromatic(
        getComputedStyle(within(accented).getByText("Accented")).color,
      ),
    ).toBe(false);

    // The ground a neutral button rests on must differ from the two surfaces
    // it is placed on, or it dissolves into them. Light hovers onto the
    // surface step itself, the shadow keeping it lifted there; dark has no
    // step above hover (the scale runs into its text tones), so its press
    // holds at hover's value.
    for (const element of [neutral, darkNeutral]) {
      const { rest, hover, surface, screen } = tonalGroundsOf(element);
      await expect(rest).not.toBe(hover);
      await expect(rest).not.toBe(surface);
      await expect(rest).not.toBe(screen);
    }
    const dark = tonalGroundsOf(darkNeutral);
    await expect(dark.hover).not.toBe(dark.surface);
    await expect(dark.hover).not.toBe(dark.screen);
    const light = tonalGroundsOf(neutral);
    await expect(light.press).not.toBe(light.hover);
  },
};
