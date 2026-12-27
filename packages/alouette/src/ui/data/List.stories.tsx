import { expect, fn, userEvent, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { BellRegularIcon } from "alouette-icons/phosphor-icons/Bell";
import { DownloadSimpleRegularIcon } from "alouette-icons/phosphor-icons/DownloadSimple";
import { FileTextRegularIcon } from "alouette-icons/phosphor-icons/FileText";
import { FolderRegularIcon } from "alouette-icons/phosphor-icons/Folder";
import { GlobeRegularIcon } from "alouette-icons/phosphor-icons/Globe";
import type { ReactNode } from "react";
import { IconButton } from "../actions/IconButton";
import { PressableListItem } from "../actions/PressableListItem";
import { Box } from "../containers/Box";
import { DensityScope } from "../containers/DensityScope";
import { Switch } from "../inputs/Switch";
import { SectionTitle } from "../layout/SectionTitle";
import { FlatList } from "../primitives/FlatList";
import { Icon } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { Avatar } from "./Avatar";
import { Badge } from "./Badge";
import { List } from "./List";
import { ListItem } from "./ListItem";

type ThisStory = StoryObj<typeof List>;

export default {
  title: "alouette/Data/List",
  component: List,
  parameters: {
    componentSubtitle:
      "Rows of content that are read, not pressed: a leading visual, a title, a secondary line and a trailing element",
    docs: {
      description: {
        component: `### Features
- \`divided\` draws a hairline between two rows, from their text column, never above the first nor below the last
- \`leading\` and \`trailing\` take any node: the text gives way to them, truncated by default (\`titleTruncation="none"\` wraps the title)
- A control in \`trailing\` is pressed on its own: the row takes no press. A row that opens something is a \`PressableListItem\`
- The list draws no surface: \`<Box className="surface p-0">\` around it makes a card, \`className="-mx-m"\` aligns its text with the page
- A long list is a \`FlatList\` or a \`ScreenFlatList\`, whose rows are \`ListItem\`s with \`divided={index > 0}\`

### Usage
~~~tsx
<Box className="surface p-0">
  <List divided aria-label="Members">
    <ListItem
      leading={<Avatar name="Ada Lovelace" />}
      title="Ada Lovelace"
      description="ada@alouette.dev"
      trailing={<Badge size="sm">Owner</Badge>}
    />
    <ListItem
      leading={<Avatar name="Grace Hopper" />}
      title="Grace Hopper"
      description="grace@alouette.dev"
    />
  </List>
</Box>
~~~`,
      },
    },
  },
} satisfies Meta<typeof List>;

function MemberRows(): ReactNode {
  return (
    <>
      <ListItem
        leading={<Avatar size="lg" name="Ada Lovelace" />}
        title="Ada Lovelace"
        description="ada@alouette.dev"
        trailing={<Badge size="sm">Owner</Badge>}
      />
      <ListItem
        leading={<Avatar size="lg" name="Grace Hopper" />}
        title="Grace Hopper"
        description="grace@alouette.dev"
      />
      <ListItem
        leading={<Avatar size="lg" name="Alan Turing" />}
        title="Alan Turing"
        description="alan@octo-org.dev"
        trailing={
          <Badge size="sm" variant="outlined" accent="neutral">
            Guest
          </Badge>
        }
      />
    </>
  );
}

function SettingValue({ children }: { children: string }): ReactNode {
  return <Text className="text-sm text-muted">{children}</Text>;
}

function SettingsList(): ReactNode {
  return (
    <List divided aria-label="Settings">
      <ListItem
        leading={<Icon icon={<GlobeRegularIcon />} />}
        title="Language"
        trailing={<SettingValue>English</SettingValue>}
      />
      <ListItem
        leading={<Icon icon={<BellRegularIcon />} />}
        title="Notifications"
        trailing={<Switch aria-label="Notifications" />}
      />
      <ListItem
        leading={<Icon icon={<FolderRegularIcon />} />}
        title="Storage"
        trailing={
          <Badge size="sm" accent="warning">
            Almost full
          </Badge>
        }
      />
      <ListItem
        leading={<Icon icon={<FileTextRegularIcon />} />}
        title="Terms of service"
        trailing={
          <IconButton
            size="sm"
            variant="soft"
            accent="neutral"
            icon={<DownloadSimpleRegularIcon />}
            aria-label="Download the terms of service"
            onPress={fn()}
          />
        }
      />
    </List>
  );
}

interface LongRowsProps {
  titleTruncation?: "none";
}

function LongRows({ titleTruncation }: LongRowsProps): ReactNode {
  return (
    <Box className="surface p-0 w-[320px]">
      <List divided aria-label="Files">
        <ListItem
          titleTruncation={titleTruncation}
          leading={<Icon icon={<FileTextRegularIcon />} />}
          title="Minutes of the quarterly planning meeting"
          trailing={<SettingValue>2.4 MB</SettingValue>}
        />
        <ListItem
          titleTruncation={titleTruncation}
          leading={<Icon icon={<FileTextRegularIcon />} />}
          title="Accessibility review of the inputs and the dialogs"
          description="Every finding of the review, with the component it is about, its severity and the pull request fixing it"
          trailing={
            <IconButton
              size="sm"
              variant="soft"
              accent="neutral"
              icon={<DownloadSimpleRegularIcon />}
              aria-label="Download the accessibility review"
              onPress={fn()}
            />
          }
        />
      </List>
    </Box>
  );
}

interface Member {
  name: string;
  email: string;
}

function VirtualizedMembers(): ReactNode {
  return (
    <Box className="surface p-0 h-[200px]">
      <FlatList<Member>
        role="list"
        aria-label="All members"
        data={[
          { name: "Ada Lovelace", email: "ada@alouette.dev" },
          { name: "Alan Turing", email: "alan@octo-org.dev" },
          { name: "Barbara Liskov", email: "barbara@alouette.dev" },
          { name: "Grace Hopper", email: "grace@alouette.dev" },
        ]}
        keyExtractor={(member) => member.email}
        renderItem={({ item, index }) => (
          <ListItem
            divided={index > 0}
            leading={<Avatar name={item.name} />}
            title={item.name}
            description={item.email}
          />
        )}
      />
    </Box>
  );
}

export const ListPreviewStory: ThisStory = {
  name: "List Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { divided: true, "aria-label": "Members" },
  render: (args) => (
    <List {...args}>
      <MemberRows />
    </List>
  ),
};

export const ListVariantsStory: ThisStory = {
  name: "List Variants",
  render: () => (
    <Story>
      <Story.Section title="Title only">
        <List aria-label="Teams">
          <ListItem title="Design" />
          <ListItem title="Engineering" />
          <ListItem title="Support" />
        </List>
      </Story.Section>
      <Story.Section title="With description">
        <List aria-label="Teams with description">
          <ListItem title="Design" description="4 members" />
          <ListItem title="Engineering" description="12 members" />
        </List>
      </Story.Section>
      <Story.Section title="Divided, on the page">
        <SectionTitle>Members</SectionTitle>
        <List divided aria-label="Members" className="-mx-m">
          <ListItem
            leading={<Avatar size="lg" name="Ada Lovelace" />}
            title="Ada Lovelace"
            description="ada@alouette.dev"
          />
          <ListItem
            leading={<Avatar size="lg" name="Grace Hopper" />}
            title="Grace Hopper"
            description="grace@alouette.dev"
          />
        </List>
      </Story.Section>
      <Story.Section title="In a card">
        <Box className="surface p-0">
          <List divided aria-label="Members in a card">
            <MemberRows />
          </List>
        </Box>
      </Story.Section>
      <Story.Section title="Trailing">
        <Box className="surface p-0">
          <SettingsList />
        </Box>
      </Story.Section>
      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <Box className="surface p-0">
            <SettingsList />
          </Box>
        </DensityScope>
        <DensityScope density="compact">
          <Box className="surface p-0">
            <List divided aria-label="Compact members">
              <MemberRows />
            </List>
          </Box>
        </DensityScope>
      </Story.Section>
      <Story.Section title="Narrow, truncated and wrapped">
        <View className="flex-row flex-wrap gap-m items-start">
          <LongRows />
          <LongRows titleTruncation="none" />
        </View>
      </Story.Section>
      <Story.Section title="With content">
        <Box className="surface p-0">
          <List divided aria-label="Releases">
            <ListItem
              title="Version 2.0"
              description="Published on 12 August 2026"
              trailing={<SettingValue>4.2 MB</SettingValue>}
            >
              <View className="flex-row flex-wrap gap-xxs pt-xxs">
                <Badge size="sm">Latest</Badge>
                <Badge size="sm" accent="warning">
                  Breaking changes
                </Badge>
              </View>
            </ListItem>
            <ListItem
              title="Version 1.9"
              description="Published on 3 June 2026"
              trailing={<SettingValue>4.1 MB</SettingValue>}
            />
          </List>
        </Box>
      </Story.Section>
      <Story.Section title="Beside pressable rows">
        <View className="gap-xs">
          <Box className="surface p-0">
            <List divided aria-label="Account">
              <ListItem
                title="Plan"
                trailing={<SettingValue>Team</SettingValue>}
              />
              <ListItem title="Workspace" description="alouette" />
            </List>
          </Box>
          <PressableListItem onPress={fn()}>
            <Text className="font-body-bold">Invoices</Text>
          </PressableListItem>
          <PressableListItem aria-label="Open Payment method" onPress={fn()}>
            <View className="gap-xxs">
              <Text className="font-body-bold">Payment method</Text>
              <Text className="text-sm text-muted">Visa ending in 4242</Text>
            </View>
          </PressableListItem>
        </View>
      </Story.Section>
      <Story.Section title="Rows of a FlatList">
        <VirtualizedMembers />
      </Story.Section>
    </Story>
  ),
};

// The top borders of the rows' columns that the list does not clip.
function hairlinesOf(list: HTMLElement): Element[] {
  const listTop = list.getBoundingClientRect().top;
  return within(list)
    .getAllByRole("listitem")
    .flatMap((row) => [...row.children])
    .filter(
      (column) =>
        getComputedStyle(column).borderTopWidth === "1px" &&
        column.getBoundingClientRect().top >= listTop,
    );
}

export const ListTestsStory: ThisStory = {
  name: "List Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Divided">
        <List divided aria-label="Members">
          <MemberRows />
          <ListItem title="Barbara Liskov" />
        </List>
        <List aria-label="Undivided">
          <MemberRows />
        </List>
      </Story.Section>
      <Story.Section title="Heights">
        <List aria-label="comfortable">
          <ListItem title="Language" />
          <ListItem
            leading={<Avatar size="lg" name="Ada Lovelace" />}
            title="Language"
            trailing={
              <IconButton
                size="sm"
                icon={<DownloadSimpleRegularIcon />}
                aria-label="Download"
                onPress={fn()}
              />
            }
          />
          <ListItem title="Language" description="English" />
        </List>
        <PressableListItem onPress={fn()}>
          <Text className="font-body-bold">Invoices</Text>
        </PressableListItem>
        <DensityScope density="compact">
          <List aria-label="compact">
            <ListItem title="Language" />
            <ListItem title="Language" description="English" />
          </List>
        </DensityScope>
      </Story.Section>
      <Story.Section title="Trailing">
        <SettingsList />
      </Story.Section>
      <Story.Section title="Narrow">
        <LongRows />
        <LongRows titleTruncation="none" />
      </Story.Section>
      <Story.Section title="FlatList">
        <VirtualizedMembers />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // Real list markup, with none of the browser's bullets or insets.
    const members = canvas.getByRole("list", { name: "Members" });
    const memberRows = within(members).getAllByRole("listitem");
    await expect(members.tagName).toBe("UL");
    await expect(memberRows.map((row) => row.tagName)).toEqual([
      "LI",
      "LI",
      "LI",
      "LI",
    ]);
    await expect(getComputedStyle(members).listStyleType).toBe("none");
    await expect(getComputedStyle(members).paddingLeft).toBe("0px");

    // One hairline fewer than rows, though a component renders the first three:
    // the first one's is over the top edge, clipped.
    await expect(getComputedStyle(members).overflow).toBe("hidden");
    const hairlines = hairlinesOf(members);
    await expect(hairlines).toHaveLength(memberRows.length - 1);
    await expect(memberRows[0]!.contains(hairlines[0]!)).toBe(false);
    await expect(
      hairlinesOf(canvas.getByRole("list", { name: "Undivided" })),
    ).toHaveLength(0);

    // Each one starts where the text of its row does, the last row having no
    // leading slot, and stops at the row's own inset.
    for (const [index, title] of [
      "Grace Hopper",
      "Alan Turing",
      "Barbara Liskov",
    ].entries()) {
      const hairline = hairlines[index]!.getBoundingClientRect();
      const row = memberRows[index + 1]!;
      await expect(hairline.left).toBeCloseTo(
        within(row).getByText(title).getBoundingClientRect().left,
        1,
      );
      await expect(row.getBoundingClientRect().right - hairline.right).toBe(16);
      await expect(hairline.top).toBe(row.getBoundingClientRect().top);
    }

    // A row holding a title keeps one height with or without its slots, the
    // height of a pressable row.
    const heightsOf = (name: string): number[] =>
      within(canvas.getByRole("list", { name }))
        .getAllByRole("listitem")
        .map((row) => row.getBoundingClientRect().height);
    const comfortable = heightsOf("comfortable");
    const compact = heightsOf("compact");
    const pressable = canvas
      .getByRole("button", { name: "Invoices" })
      .getBoundingClientRect().height;
    await expect(comfortable[0]).toBeGreaterThanOrEqual(44);
    await expect(comfortable[0]).toBeCloseTo(pressable, 1);
    await expect(comfortable[1]).toBeCloseTo(comfortable[0]!, 1);
    await expect(comfortable[2]).toBeGreaterThan(comfortable[0]!);
    await expect(compact[0]).toBe(36);
    await expect(compact[1]).toBeLessThan(comfortable[2]!);

    // The row takes no press: a control in it is the only thing to press, and
    // the only Tab stop.
    const settings = within(canvas.getByRole("list", { name: "Settings" }));
    const toggle = settings.getByRole("switch", { name: "Notifications" });
    await expect(toggle).not.toBeChecked();
    await userEvent.click(settings.getByText("Notifications"));
    await expect(toggle).not.toBeChecked();
    await userEvent.click(toggle);
    await expect(toggle).toBeChecked();
    await userEvent.tab();
    await expect(
      settings.getByRole("button", { name: "Download the terms of service" }),
    ).toHaveFocus();
    for (const row of settings.getAllByRole("listitem")) {
      await expect(row).not.toHaveAttribute("tabindex");
    }

    // A long title is cut on one line, or wraps: never over the trailing slot.
    const [truncated, wrapped] = canvas
      .getAllByRole("list", { name: "Files" })
      .map((list) => within(list).getAllByRole("listitem")[0]!);
    const longTitle = "Minutes of the quarterly planning meeting";
    const cut = within(truncated!).getByText(longTitle);
    const whole = within(wrapped!).getByText(longTitle);
    await expect(cut.scrollWidth).toBeGreaterThan(cut.clientWidth);
    await expect(whole.scrollWidth).toBe(whole.clientWidth);
    await expect(whole.clientHeight).toBeGreaterThan(cut.clientHeight);
    for (const row of [truncated!, wrapped!]) {
      const size = within(row).getByText("2.4 MB");
      await expect(size.scrollWidth).toBe(size.clientWidth);
      await expect(
        within(row).getByText(longTitle).getBoundingClientRect().right,
      ).toBeLessThanOrEqual(size.getBoundingClientRect().left);
    }

    // The same rows, virtualized.
    const virtualized = canvas.getByRole("list", { name: "All members" });
    const virtualizedRows = within(virtualized).getAllByRole("listitem");
    await expect(virtualizedRows).toHaveLength(4);
    await expect(hairlinesOf(virtualized)).toHaveLength(3);
  },
};
