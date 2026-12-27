import { expect, fn, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { BirdRegularIcon } from "alouette-icons/phosphor-icons/Bird";
import type { ReactNode } from "react";
import { Button } from "../actions/Button";
import { Box } from "../containers/Box";
import { Paragraph, Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { AppHeader } from "./AppHeader";
import { AppHeaderBrand } from "./AppHeaderBrand";
import { AppLayout } from "./AppLayout";
import { BrandLogo } from "./BrandLogo";
import { ScreenCenterLayout } from "./ScreenCenterLayout";
import { ScreenScrollView } from "./ScreenScrollView";

type ThisStory = StoryObj<typeof ScreenCenterLayout>;

export default {
  title: "alouette/Layout/ScreenCenterLayout",
  component: ScreenCenterLayout,
  parameters: {
    componentSubtitle:
      "Sign-in, splash or empty-state frame: a header, a footer and the content centered in the space they leave, filling its parent.",
    docs: {
      description: {
        component: `### Composition
~~~tsx
<ScreenScrollView contentContainerClassName="p-m">
  <ScreenCenterLayout
    header={<BrandLogo icon={<BirdRegularIcon />} />}
    content={<SignInForm />}
    footer={<Text className="text-sm text-muted">v2.4.0</Text>}
  />
</ScreenScrollView>
~~~

- All three slots are required — pass \`null\` for one that has nothing in it
- It fills its parent (\`grow\`), never the viewport: inside a screen scroll container whose content grows, or in the \`main\` of an \`AppLayout\` / \`AppShell\`, it takes exactly the room the chrome and the padding leave, so the screen scrolls only when its content is taller than that
- It scrolls nothing and applies no insets: the scroll container around it does both`,
      },
    },
  },
} satisfies Meta<typeof ScreenCenterLayout>;

function DemoHeader(): ReactNode {
  return (
    <View className="items-center">
      <BrandLogo icon={<BirdRegularIcon />} />
    </View>
  );
}

function DemoContent(): ReactNode {
  return (
    <Box className="surface surface-sm w-full max-w-[360px] gap-m">
      <Text role="heading" aria-level={1} className="font-heading-bold text-xl">
        Sign in
      </Text>
      <Paragraph className="text-muted text-base">
        Welcome back. Continue with the account you used last time.
      </Paragraph>
      <Button text="Continue" onPress={fn()} />
    </Box>
  );
}

function DemoFooter(): ReactNode {
  return <Text className="self-center text-sm text-muted">v2.4.0</Text>;
}

interface FrameProps {
  children: ReactNode;
  className?: string;
}

/** Stories run in a page that has no height of its own — the screen needs one. */
function Frame({ children, className = "h-[560px]" }: FrameProps): ReactNode {
  return <View className={className}>{children}</View>;
}

function DemoHeaderBar(): ReactNode {
  return (
    <AppHeader
      brand={
        <AppHeaderBrand
          href="/"
          brandLogo={<BrandLogo icon={<BirdRegularIcon />} />}
          title="Alouette"
        />
      }
      contentWidth="full"
    />
  );
}

export const PreviewScreenCenterLayoutStory: ThisStory = {
  name: "ScreenCenterLayout Preview",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Frame>
      <ScreenScrollView contentContainerClassName="p-m">
        <ScreenCenterLayout
          header={<DemoHeader />}
          content={<DemoContent />}
          footer={<DemoFooter />}
        />
      </ScreenScrollView>
    </Frame>
  ),
};

export const VariantsScreenCenterLayoutStory: ThisStory = {
  name: "ScreenCenterLayout Variants",
  render: () => (
    <Story>
      <Story.Section title="In a screen scroll view">
        <Frame>
          <ScreenScrollView contentContainerClassName="p-m">
            <ScreenCenterLayout
              header={<DemoHeader />}
              content={<DemoContent />}
              footer={<DemoFooter />}
            />
          </ScreenScrollView>
        </Frame>
      </Story.Section>

      <Story.Section title="Under the application header">
        <Frame>
          <AppLayout header={<DemoHeaderBar />}>
            <View className="grow p-m">
              <ScreenCenterLayout
                header={null}
                content={<DemoContent />}
                footer={<DemoFooter />}
              />
            </View>
          </AppLayout>
        </Frame>
      </Story.Section>

      <Story.Section title="Content only">
        <Frame>
          <ScreenScrollView contentContainerClassName="p-m">
            <ScreenCenterLayout
              header={null}
              content={<DemoContent />}
              footer={null}
            />
          </ScreenScrollView>
        </Frame>
      </Story.Section>

      <Story.Section title="Taller than its frame">
        <Text className="text-sm text-muted">
          The frame grows with its content: the scroll container scrolls it.
        </Text>
        <Frame className="h-[240px] w-[320px]">
          <ScreenScrollView contentContainerClassName="p-m">
            <ScreenCenterLayout
              header={<DemoHeader />}
              content={<DemoContent />}
              footer={<DemoFooter />}
            />
          </ScreenScrollView>
        </Frame>
      </Story.Section>
    </Story>
  ),
};

/** The nearest ancestor that scrolls vertically: the screen's scroll view. */
function scrollContainerOf(element: HTMLElement): HTMLElement {
  let ancestor = element.parentElement;
  while (
    ancestor &&
    !/auto|scroll/.test(getComputedStyle(ancestor).overflowY)
  ) {
    ancestor = ancestor.parentElement;
  }
  if (!ancestor) throw new Error("expected a scroll container");
  return ancestor;
}

async function expectFilledWithoutOverflow(region: HTMLElement): Promise<void> {
  const regionCanvas = within(region);
  const heading = regionCanvas.getByRole("heading", { name: "Sign in" });
  const scroll = scrollContainerOf(heading);
  // Nothing to scroll: the frame takes the room left, not a viewport's height.
  await expect(scroll.scrollHeight).toBe(scroll.clientHeight);
  // …and all of it: the footer sits at the bottom of that room, the content
  // in the middle of the space above it.
  const scrollBox = scroll.getBoundingClientRect();
  const footerBox = regionCanvas.getByText("v2.4.0").getBoundingClientRect();
  await expect(scrollBox.bottom - footerBox.bottom).toBeLessThanOrEqual(16);
  await expect(scrollBox.bottom - footerBox.bottom).toBeGreaterThan(0);
}

export const TestsScreenCenterLayoutStory: ThisStory = {
  name: "ScreenCenterLayout Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Under the application header">
        <View role="region" aria-label="Under a header">
          <Frame className="h-[420px]">
            <AppLayout header={<DemoHeaderBar />}>
              <View className="grow p-m">
                <ScreenCenterLayout
                  header={null}
                  content={<DemoContent />}
                  footer={<DemoFooter />}
                />
              </View>
            </AppLayout>
          </Frame>
        </View>
      </Story.Section>
      <Story.Section title="In a padded screen scroll view">
        <View role="region" aria-label="In a scroll view">
          <Frame className="h-[420px]">
            <ScreenScrollView contentContainerClassName="p-m">
              <ScreenCenterLayout
                header={<DemoHeader />}
                content={<DemoContent />}
                footer={<DemoFooter />}
              />
            </ScreenScrollView>
          </Frame>
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectFilledWithoutOverflow(
      canvas.getByRole("region", { name: "Under a header" }),
    );
    await expectFilledWithoutOverflow(
      canvas.getByRole("region", { name: "In a scroll view" }),
    );
  },
};
