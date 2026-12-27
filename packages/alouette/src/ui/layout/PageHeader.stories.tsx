import { expect, fn, userEvent, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { DotsThreeVerticalRegularIcon } from "alouette-icons/phosphor-icons/DotsThreeVertical";
import { PlusRegularIcon } from "alouette-icons/phosphor-icons/Plus";
import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import { Button } from "../actions/Button";
import { IconButton } from "../actions/IconButton";
import { Menu } from "../actions/Menu";
import { MenuItem } from "../actions/MenuItem";
import { Box } from "../containers/Box";
import { DensityScope } from "../containers/DensityScope";
import { BreadcrumbItem } from "../navigation/BreadcrumbItem";
import { Breadcrumbs } from "../navigation/Breadcrumbs";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { PageHeader } from "./PageHeader";
import { PageHeaderBack } from "./PageHeaderBack";
import { ScreenScrollView } from "./ScreenScrollView";
import { SectionTitle } from "./SectionTitle";

type ThisStory = StoryObj<typeof PageHeader>;

export default {
  title: "alouette/Layout/PageHeader",
  component: PageHeader,
  parameters: {
    componentSubtitle:
      "The top of a screen's content: its title, where it sits and what can be done on it.",
    docs: {
      description: {
        component: `### Composition
~~~tsx
<View className="page-container gap-l py-l">
  <PageHeader
    title="Repositories"
    back={
      <Link asChild href="/organizations/alouette">
        <PageHeaderBack label="Back to alouette" />
      </Link>
    }
    actions={
      <>
        <Button accent="neutral" text="Import" onPress={openImport} />
        <Button variant="filled" text="New repository" onPress={create} />
      </>
    }
  />
  {content}
</View>
~~~

- The screen's only level 1 heading (an \`<h1>\` on web); the sections below it take a \`SectionTitle\`
- The actions sit beside the title while both fit on a line and drop under it otherwise. In a header 960px wide or more, a long title wraps beside them
- The actions are the direct children of the fragment, the primary one last. Under 480px it fills the width left on its line, so it never hangs alone
- \`back\` or \`breadcrumbs\`: the last crumb but one already leads back
- \`description\` is for what the title does not say, and most pages need none
- It has no material and no margin of its own: the page column spaces it from the content`,
      },
    },
  },
} satisfies Meta<typeof PageHeader>;

function RepositoryBreadcrumbs(): ReactNode {
  return (
    <Breadcrumbs onNavigate={fn()}>
      <BreadcrumbItem href="/alouette" label="alouette" />
      <BreadcrumbItem href="/alouette/repositories" label="Repositories" />
      <BreadcrumbItem label="design-system" />
    </Breadcrumbs>
  );
}

export const PageHeaderPreviewStory: ThisStory = {
  name: "PageHeader Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    title: "Repositories",
    actions: <Button variant="filled" text="New repository" onPress={fn()} />,
  },
  render: (args) => <PageHeader {...args} />,
};

export const PageHeaderVariantsStory: ThisStory = {
  name: "PageHeader Variants",
  render: () => (
    <Story>
      <Story.Section title="Title only">
        <PageHeader title="Repositories" />
      </Story.Section>

      <Story.Section title="With actions">
        <PageHeader
          title="Repositories"
          actions={
            <>
              <Button accent="neutral" text="Import" onPress={fn()} />
              <Button
                variant="filled"
                icon={<PlusRegularIcon />}
                text="New repository"
                onPress={fn()}
              />
            </>
          }
        />
      </Story.Section>

      <Story.Section title="With breadcrumbs">
        <PageHeader
          breadcrumbs={<RepositoryBreadcrumbs />}
          title="design-system"
          actions={<Button text="Edit" onPress={fn()} />}
        />
      </Story.Section>

      <Story.Section title="With a way back">
        <PageHeader
          back={<PageHeaderBack label="Back to members" onPress={fn()} />}
          title="Christine Moreau"
          actions={<Button text="Edit" onPress={fn()} />}
        />
      </Story.Section>

      <Story.Section title="With a description">
        <PageHeader
          title="Audit log"
          description="Entries are kept for 90 days."
          actions={<Button accent="neutral" text="Export" onPress={fn()} />}
        />
      </Story.Section>

      <Story.Section title="Way back and description">
        <PageHeader
          back={<PageHeaderBack label="Back to settings" onPress={fn()} />}
          title="Audit log"
          description="Entries are kept for 90 days."
        />
      </Story.Section>

      <Story.Section title="Long title beside three actions">
        <PageHeader
          back={<PageHeaderBack label="Back to releases" onPress={fn()} />}
          title="Move every pressable surface of the design system to the tonal material, on web and native"
          actions={
            <>
              <Button accent="neutral" text="Export" onPress={fn()} />
              <Button accent="neutral" text="Archive" onPress={fn()} />
              <Button variant="filled" text="Publish" onPress={fn()} />
            </>
          }
        />
      </Story.Section>

      <Story.Section title="Tablet: a long title over its actions">
        <View className="w-[680px] max-w-full">
          <PageHeader
            title="Move every pressable surface to the tonal material"
            actions={
              <>
                <Button accent="neutral" text="Export" onPress={fn()} />
                <Button accent="neutral" text="Archive" onPress={fn()} />
                <Button variant="filled" text="Publish" onPress={fn()} />
              </>
            }
          />
        </View>
      </Story.Section>

      <Story.Section title="Phone: an action that fits">
        <View className="w-[340px] max-w-full">
          <PageHeader
            title="Members"
            actions={<Button text="Invite" onPress={fn()} />}
          />
        </View>
      </Story.Section>

      <Story.Section title="Phone: one action under the title">
        <View className="w-[340px] max-w-full">
          <PageHeader
            back={<PageHeaderBack label="Back to settings" onPress={fn()} />}
            title="Notification preferences"
            description="They apply to every device you are signed in on."
            actions={
              <Button variant="filled" text="Add a rule" onPress={fn()} />
            }
          />
        </View>
      </Story.Section>

      <Story.Section title="Phone: three actions">
        <View className="w-[340px] max-w-full">
          <PageHeader
            breadcrumbs={
              <Breadcrumbs onNavigate={fn()}>
                <BreadcrumbItem href="/alouette" label="alouette" />
                <BreadcrumbItem label="design-system" />
              </Breadcrumbs>
            }
            title="design-system"
            actions={
              <>
                <Button accent="neutral" text="Export" onPress={fn()} />
                <Button accent="neutral" text="Archive" onPress={fn()} />
                <Button
                  variant="filled"
                  text="Publish a release"
                  onPress={fn()}
                />
              </>
            }
          />
        </View>
      </Story.Section>

      <Story.Section title="Phone: a menu before the primary action">
        <View className="w-[340px] max-w-full">
          <PageHeader
            title="Move every pressable surface to the tonal material"
            actions={
              <>
                <Menu
                  label="More actions"
                  align="start"
                  render={(triggerProps) => (
                    <IconButton
                      {...triggerProps}
                      accent="neutral"
                      icon={<DotsThreeVerticalRegularIcon />}
                      aria-label="More actions"
                    />
                  )}
                >
                  <MenuItem label="Archive" onPress={fn()} />
                </Menu>
                <Button variant="filled" text="Publish" onPress={fn()} />
              </>
            }
          />
        </View>
      </Story.Section>

      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <PageHeader
            back={<PageHeaderBack label="Back to alouette" onPress={fn()} />}
            title="Repositories"
            actions={
              <>
                <Button accent="neutral" text="Import" onPress={fn()} />
                <Button variant="filled" text="New repository" onPress={fn()} />
              </>
            }
          />
        </DensityScope>
      </Story.Section>

      <Story.Section title="In a page column">
        <View className="h-[360px]">
          <ScreenScrollView>
            <View className="page-container gap-l py-l">
              <PageHeader
                back={
                  <PageHeaderBack label="Back to dashboard" onPress={fn()} />
                }
                title="Repositories"
                actions={
                  <Button
                    variant="filled"
                    text="New repository"
                    onPress={fn()}
                  />
                }
              />
              <View className="gap-xs">
                <SectionTitle>Recently updated</SectionTitle>
                <Box className="surface surface-sm">
                  <Text>alouette/design-system</Text>
                </Box>
                <Box className="surface surface-sm">
                  <Text>octo-org/website</Text>
                </Box>
              </View>
            </View>
          </ScreenScrollView>
        </View>
      </Story.Section>
    </Story>
  ),
};

interface ArrangementPageHeaderProps {
  title: string;
  publishText?: string;
}

function ArrangementPageHeader({
  title,
  publishText = "Publish",
}: ArrangementPageHeaderProps): ReactNode {
  return (
    <PageHeader
      back={<PageHeaderBack label={`Back from ${title}`} onPress={fn()} />}
      title={title}
      actions={
        <>
          <Button accent="neutral" text="Export" onPress={fn()} />
          <Button accent="neutral" text="Archive" onPress={fn()} />
          {/* A conditional action does not take the primary one's place. */}
          <Button variant="filled" text={publishText} onPress={fn()} />
          {false}
        </>
      }
    />
  );
}

export const PageHeaderArrangementTestsStory: ThisStory = {
  name: "PageHeader Arrangement Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <View role="group" aria-label="wide" className="w-[1000px]">
        <ArrangementPageHeader title="Move every pressable surface of the design system to the tonal material" />
      </View>
      <View role="group" aria-label="described" className="w-[600px]">
        <PageHeader
          title="Audit log"
          description="Entries are kept for 90 days, then moved to the archive your organization has set up."
          actions={<Button text="Export" onPress={fn()} />}
        />
      </View>
      <View role="group" aria-label="tablet" className="w-[680px]">
        <ArrangementPageHeader title="Move every pressable surface to the tonal material" />
      </View>
      <View role="group" aria-label="phone" className="w-[340px]">
        <ArrangementPageHeader
          title="Move every pressable surface to the tonal material"
          publishText="Publish a release"
        />
      </View>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const groupOf = (name: string): HTMLElement =>
      canvas.getByRole("group", { name });
    const titleOf = (name: string): DOMRect =>
      within(groupOf(name))
        .getByRole("heading", { level: 1 })
        .getBoundingClientRect();
    const buttonOf = (name: string, label: RegExp): DOMRect =>
      within(groupOf(name))
        .getByRole("button", { name: label })
        .getBoundingClientRect();
    const middleOf = ({ top, height }: DOMRect): number => top + height / 2;

    // 1000px: the title wraps beside the actions, level with its first line
    // (40px each).
    const wide = groupOf("wide").getBoundingClientRect();
    const wideTitle = titleOf("wide");
    const firstLineMiddle = wideTitle.top + 20;
    await expect(wideTitle.height).toBeGreaterThan(70);
    await expect(wideTitle.width).toBeGreaterThanOrEqual(300);
    await expect(
      Math.abs(middleOf(buttonOf("wide", /^Back/)) - firstLineMiddle),
    ).toBeLessThan(3);
    for (const label of [/^Export$/, /^Archive$/, /^Publish$/]) {
      const action = buttonOf("wide", label);
      await expect(action.left).toBeGreaterThan(wideTitle.right);
      await expect(Math.abs(middleOf(action) - firstLineMiddle)).toBeLessThan(
        3,
      );
    }
    await expect(
      Math.abs(buttonOf("wide", /^Publish$/).right - wide.right),
    ).toBeLessThan(1);

    // A description longer than the room left does not push the action down.
    await expect(
      Math.abs(
        middleOf(buttonOf("described", /^Export$/)) -
          middleOf(titleOf("described")),
      ),
    ).toBeLessThan(3);

    // 680px: the title takes the whole line, the actions the next one, at the
    // width of their labels.
    const tablet = groupOf("tablet").getBoundingClientRect();
    const tabletTitle = titleOf("tablet");
    const tabletExport = buttonOf("tablet", /^Export$/);
    const tabletPublish = buttonOf("tablet", /^Publish$/);
    await expect(tabletTitle.right).toBeGreaterThan(tablet.right - 1);
    await expect(tabletExport.top).toBeGreaterThanOrEqual(tabletTitle.bottom);
    await expect(tabletExport.left).toBe(tablet.left);
    await expect(tabletPublish.top).toBe(tabletExport.top);
    await expect(tabletPublish.width).toBeLessThan(200);

    // 340px: the primary action does not fit the line of the others, and fills
    // its own rather than hanging alone at its start.
    const phoneExport = buttonOf("phone", /^Export$/);
    const phoneArchive = buttonOf("phone", /^Archive$/);
    const phonePublish = buttonOf("phone", /^Publish a release$/);
    await expect(phoneExport.top).toBeGreaterThanOrEqual(
      titleOf("phone").bottom,
    );
    await expect(phoneArchive.top).toBe(phoneExport.top);
    await expect(phonePublish.top).toBeGreaterThanOrEqual(phoneArchive.bottom);
    await expect(Math.abs(phonePublish.width - 340)).toBeLessThan(1);
  },
};

const onBackPress = fn((event: GestureResponderEvent) => {
  event.preventDefault();
});

export const PageHeaderBackTestsStory: ThisStory = {
  name: "PageHeader Back Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <PageHeader
        breadcrumbs={<RepositoryBreadcrumbs />}
        back={
          <PageHeaderBack
            label="Back to repositories"
            href="/alouette/repositories"
            onPress={onBackPress}
          />
        }
        title="design-system"
      />
      <View role="group" aria-label="without href">
        <PageHeaderBack label="Back" onPress={onBackPress} />
      </View>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    onBackPress.mockClear();

    await expect(
      canvas.getByRole("heading", { level: 1, name: "design-system" }).tagName,
    ).toBe("H1");

    // A real anchor, so cmd-click and middle-click open the parent screen.
    const back = canvas.getByRole("link", { name: "Back to repositories" });
    await expect(back).toHaveAttribute("href", "/alouette/repositories");
    const { width, height } = back.getBoundingClientRect();
    await expect(width).toBe(44);
    await expect(height).toBe(44);
    await userEvent.click(back);
    await expect(onBackPress).toHaveBeenCalledTimes(1);

    // The trail, then the way back: the order they are read in.
    canvas.getByRole("link", { name: "Repositories" }).focus();
    await userEvent.tab();
    await expect(back).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(onBackPress).toHaveBeenCalledTimes(2);

    // Nowhere to link to (a history back): a button.
    await userEvent.click(canvas.getByRole("button", { name: "Back" }));
    await expect(onBackPress).toHaveBeenCalledTimes(3);
  },
};
