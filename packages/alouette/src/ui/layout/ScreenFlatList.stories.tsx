import { expect, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useState } from "react";
import {
  type SafeAreaEdge,
  SafeAreaScope,
} from "../../core/SafeAreaEdgesContext";
import { Button } from "../actions/Button";
import { Box } from "../containers/Box";
import { InputText } from "../inputs/InputText";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { AppHeader } from "./AppHeader";
import { AppHeaderBrand } from "./AppHeaderBrand";
import { ScreenFlatList } from "./ScreenFlatList";

export default {
  title: "alouette/Layout/ScreenFlatList",
  component: ScreenFlatList,
  parameters: {
    componentSubtitle:
      "A screen-filling FlatList: bg-screen frame, growing content, safe-area insets as content padding",
    docs: {
      description: {
        component: `### Features
- \`bg-screen min-h-full\` frame and a \`grow\` content container, both extendable through \`className\` / \`contentContainerClassName\` (merged with tailwind-merge)
- Safe-area insets applied to the **content**, so rows scroll under the system bars but the first and last one clear them
- Edges default to everything an ancestor \`SafeAreaScope\` has not declared consumed; \`edges\` overrides them per screen
- Insets are native-only: \`useSafeAreaInsets\` is stubbed to zeros on web
- \`header\` / \`footer\` scroll the app's chrome with the rows, as \`AppShell\` does: the header owns the top inset, the frame takes the bar's ground past the top, and the footer stays at the bottom of a short list. They sit in the content container, so leave it unpadded and give the rows their column (\`page-container\`); \`ListHeaderComponent\` / \`ListFooterComponent\` stay the screen's own, between the chrome and the rows
- On web, a list given a slot holds the page's \`main\` landmark: its rows and its own list header and footer, without the app's chrome

### Usage
~~~tsx
<ScreenFlatList<Contact>
  data={contacts}
  contentContainerClassName="p-m gap-xxs"
  keyExtractor={(item) => item.name}
  renderItem={({ item }) => <ContactRow name={item.name} />}
/>

<ScreenFlatList<Contact>
  header={<AppHeader brand={brand} />}
  footer={<Footer />}
  data={contacts}
  ListHeaderComponentClassName="page-container pt-m pb-xs"
  ListHeaderComponent={<Text className="font-heading-bold text-lg">Contacts</Text>}
  ItemSeparatorComponent={RowSeparator}
  keyExtractor={(item) => item.name}
  renderItem={({ item }) => (
    <View className="page-container">
      <ContactRow name={item.name} />
    </View>
  )}
/>
~~~`,
      },
    },
  },
} satisfies Meta<typeof ScreenFlatList>;

interface Contact {
  name: string;
}

function ContactRow({ name }: Contact): ReactNode {
  return (
    <Box className="surface surface-xs">
      <Text className="text-base">{name}</Text>
    </Box>
  );
}

interface ContactScreenListProps {
  edges?: readonly SafeAreaEdge[];
}

function ContactScreenList({ edges }: ContactScreenListProps): ReactNode {
  return (
    <View className="h-50">
      <ScreenFlatList<Contact>
        data={[
          { name: "Aaron" },
          { name: "Alice" },
          { name: "Bianca" },
          { name: "Bruno" },
          { name: "Cara" },
          { name: "Colette" },
          { name: "Cyrus" },
          { name: "Avery" },
        ]}
        edges={edges}
        contentContainerClassName="p-m gap-xxs"
        keyExtractor={(item) => item.name}
        renderItem={({ item }) => <ContactRow name={item.name} />}
      />
    </View>
  );
}

function RowSeparator(): ReactNode {
  return <View className="h-xxs" />;
}

function DemoFooter(): ReactNode {
  return (
    <Box role="contentinfo" className="px-m py-sm">
      <Text className="text-sm text-muted">© 2026 Alouette</Text>
    </Box>
  );
}

interface ContactScreenListWithChromeProps {
  label: string;
  contacts: Contact[];
  signedIn?: boolean;
  initialNumToRender?: number;
}

function ContactScreenListWithChrome({
  label,
  contacts,
  signedIn = true,
  initialNumToRender,
}: ContactScreenListWithChromeProps): ReactNode {
  return (
    <View className="h-[300px]">
      <ScreenFlatList<Contact>
        aria-label={label}
        header={
          signedIn ? (
            <AppHeader brand={<AppHeaderBrand title="Alouette" />} />
          ) : null
        }
        footer={<DemoFooter />}
        initialNumToRender={initialNumToRender}
        data={contacts}
        ListHeaderComponentClassName="page-container pt-m pb-xs"
        ListHeaderComponent={
          <Text className="font-heading-bold text-lg">Contacts</Text>
        }
        ItemSeparatorComponent={RowSeparator}
        keyExtractor={(item) => item.name}
        renderItem={({ item }) => (
          <View className="page-container">
            <ContactRow name={item.name} />
          </View>
        )}
      />
    </View>
  );
}

function LongContactScreenListWithChrome(): ReactNode {
  return (
    <ContactScreenListWithChrome
      label="Long list"
      contacts={[
        { name: "Aaron" },
        { name: "Alice" },
        { name: "Avery" },
        { name: "Bianca" },
        { name: "Bruno" },
        { name: "Cara" },
        { name: "Colette" },
        { name: "Cyrus" },
      ]}
    />
  );
}

function ShortContactScreenListWithChrome(): ReactNode {
  return (
    <ContactScreenListWithChrome
      label="Short list"
      contacts={[{ name: "Aaron" }]}
    />
  );
}

function WithoutHeaderContactScreenList(): ReactNode {
  return (
    <ContactScreenListWithChrome
      label="Without header"
      contacts={[{ name: "Aaron" }]}
      signedIn={false}
    />
  );
}

function TogglingHeaderContactScreenList(): ReactNode {
  const [signedIn, setSignedIn] = useState(true);
  return (
    <View className="gap-xs">
      <View className="flex-row">
        <Button
          text={signedIn ? "Sign out" : "Sign in"}
          onPress={() => {
            setSignedIn(!signedIn);
          }}
        />
      </View>
      <View className="h-[300px]">
        <ScreenFlatList<Contact>
          aria-label="Toggling header"
          header={
            signedIn ? (
              <AppHeader brand={<AppHeaderBrand title="Alouette" />} />
            ) : null
          }
          data={[{ name: "Aaron" }, { name: "Alice" }]}
          ListHeaderComponentClassName="page-container py-xs"
          ListHeaderComponent={<InputText aria-label="Filter" />}
          ItemSeparatorComponent={RowSeparator}
          keyExtractor={(item) => item.name}
          renderItem={({ item }) => (
            <View className="page-container">
              <ContactRow name={item.name} />
            </View>
          )}
        />
      </View>
    </View>
  );
}

function VirtualizedContactScreenList(): ReactNode {
  return (
    <ContactScreenListWithChrome
      label="Virtualized list"
      // Enough to scroll a snapshot without waiting for the next batches.
      initialNumToRender={40}
      contacts={Array.from({ length: 300 }, (_, index) => ({
        name: `Contact ${index}`,
      }))}
    />
  );
}

function PagedContactScreenList(): ReactNode {
  return (
    <View className="h-[300px]">
      <ScreenFlatList<Contact>
        pagingEnabled
        aria-label="Paged list"
        header={<AppHeader brand={<AppHeaderBrand title="Alouette" />} />}
        footer={<DemoFooter />}
        data={[{ name: "Aaron" }, { name: "Alice" }, { name: "Avery" }]}
        keyExtractor={(item) => item.name}
        renderItem={({ item }) => (
          <View className="page-container h-[300px] py-s">
            <ContactRow name={item.name} />
          </View>
        )}
      />
    </View>
  );
}

function InvertedContactScreenList(): ReactNode {
  return (
    <View className="h-[300px]">
      <ScreenFlatList<Contact>
        inverted
        aria-label="Inverted list"
        header={
          <AppHeader
            brand={<AppHeaderBrand title="Alouette" subtitle="Messages" />}
          />
        }
        footer={
          <Box role="contentinfo" className="px-m py-sm">
            <Text className="text-sm text-muted">© 2026 Alouette</Text>
            <Text className="text-sm text-muted">Legal notice</Text>
          </Box>
        }
        data={[{ name: "Aaron" }, { name: "Alice" }]}
        keyExtractor={(item) => item.name}
        renderItem={({ item }) => (
          <View className="page-container py-xxs">
            <ContactRow name={item.name} />
          </View>
        )}
      />
    </View>
  );
}

function UnderNativeHeaderContactScreenList(): ReactNode {
  return (
    <SafeAreaScope topOverlayHeight={48}>
      <ContactScreenListWithChrome
        label="Under a native header"
        contacts={[{ name: "Aaron" }]}
      />
    </SafeAreaScope>
  );
}

export const PreviewStory: StoryObj = {
  name: "ScreenFlatList Preview",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => <ContactScreenList />,
};

export const VariantsStory: StoryObj = {
  name: "ScreenFlatList",
  render: () => (
    <Story>
      <Story.Section title="Default (every unconsumed edge)">
        <ContactScreenList />
      </Story.Section>

      <Story.Section title="Explicit edges (bottom only)">
        <ContactScreenList edges={["bottom"]} />
      </Story.Section>

      <Story.Section title="Under a header — SafeAreaScope consumes the top">
        <SafeAreaScope consumedEdges={["top"]}>
          <ContactScreenList />
        </SafeAreaScope>
      </Story.Section>

      <Story.Section title="With the app's header and footer">
        <LongContactScreenListWithChrome />
      </Story.Section>

      <Story.Section title="Short list — the footer stays at the bottom">
        <ShortContactScreenListWithChrome />
      </Story.Section>

      <Story.Section title="Header slot rendering nothing">
        <WithoutHeaderContactScreenList />
      </Story.Section>

      <Story.Section title="Under a transparent native header">
        <UnderNativeHeaderContactScreenList />
      </Story.Section>

      <Story.Section title="More rows than are rendered, scrolled">
        <VirtualizedContactScreenList />
      </Story.Section>

      <Story.Section title="Paged — each row snaps">
        <PagedContactScreenList />
      </Story.Section>

      <Story.Section title="Inverted — the header at the bottom">
        <InvertedContactScreenList />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    for (const list of within(canvasElement).getAllByLabelText(
      "Virtualized list",
    )) {
      list.scrollTop = 1000;
      await expect(list.scrollTop).toBe(1000);
    }
  },
};

export const TestsStory: StoryObj = {
  name: "ScreenFlatList Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Long list">
        <LongContactScreenListWithChrome />
      </Story.Section>

      <Story.Section title="Short list">
        <ShortContactScreenListWithChrome />
      </Story.Section>

      <Story.Section title="Header slot rendering nothing">
        <WithoutHeaderContactScreenList />
      </Story.Section>

      <Story.Section title="Header slot toggling">
        <TogglingHeaderContactScreenList />
      </Story.Section>

      <Story.Section title="Under a transparent native header">
        <UnderNativeHeaderContactScreenList />
      </Story.Section>

      <Story.Section title="More rows than are rendered">
        <VirtualizedContactScreenList />
      </Story.Section>

      <Story.Section title="Paged — each row snaps">
        <PagedContactScreenList />
      </Story.Section>

      <Story.Section title="Inverted — the header at the bottom">
        <InvertedContactScreenList />
      </Story.Section>

      <Story.Section title="Without slots">
        <ContactScreenList />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const list = canvas.getByLabelText("Long list");
    const listCanvas = within(list);
    const listBox = list.getBoundingClientRect();
    const headerBox = listCanvas.getByRole("banner").getBoundingClientRect();
    const titleBox = listCanvas.getByText("Contacts").getBoundingClientRect();
    const firstRowBox = listCanvas.getByText("Aaron").getBoundingClientRect();

    // The header spans the frame from its top edge, above the screen's own
    // list header, while that header and the rows keep their page column.
    await expect(headerBox.top).toBeCloseTo(listBox.top, 0);
    await expect(headerBox.width).toBeCloseTo(list.clientWidth, 0);
    await expect(titleBox.top).toBeGreaterThanOrEqual(headerBox.bottom);
    await expect(titleBox.left).toBeGreaterThan(headerBox.left);
    await expect(firstRowBox.left).toBeGreaterThan(titleBox.left);

    // Past the top, the frame shows the bar's ground, not the screen's.
    await expect(getComputedStyle(list).backgroundImage).toContain(
      "linear-gradient",
    );

    // The chrome scrolls with the rows: the footer closes the scrolled list.
    await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
    await expect(
      listCanvas.getByRole("contentinfo").getBoundingClientRect().bottom,
    ).toBeGreaterThan(listBox.bottom);

    // A list too short to reach the bottom still ends on its footer.
    const shortList = canvas.getByLabelText("Short list");
    await expect(shortList.scrollHeight).toBe(shortList.clientHeight);
    await expect(
      within(shortList).getByRole("contentinfo").getBoundingClientRect().bottom,
    ).toBeCloseTo(shortList.getBoundingClientRect().bottom, 0);

    // A header slot rendering nothing keeps the screen's own ground, and the
    // list's own header still gets its class through the FlatList primitive.
    const withoutHeader = canvas.getByLabelText("Without header");
    const withoutHeaderCanvas = within(withoutHeader);
    await expect(withoutHeaderCanvas.queryByRole("banner")).toBeNull();
    await expect(getComputedStyle(withoutHeader).backgroundImage).toBe("none");
    await expect(
      withoutHeaderCanvas.getByText("Contacts").getBoundingClientRect().left,
    ).toBeGreaterThan(withoutHeader.getBoundingClientRect().left);

    // The header slot coming and going never remounts the screen's own list
    // header: what was typed in it survives signing out and back in.
    const toggling = within(canvas.getByLabelText("Toggling header"));
    const filter = toggling.getByLabelText("Filter");
    await userEvent.type(filter, "Al");
    await userEvent.click(canvas.getByRole("button", { name: "Sign out" }));
    await expect(toggling.queryByRole("banner")).toBeNull();
    await expect(toggling.getByLabelText("Filter")).toBe(filter);
    await userEvent.click(canvas.getByRole("button", { name: "Sign in" }));
    await expect(toggling.getByRole("banner")).toBeInTheDocument();
    await expect(toggling.getByLabelText("Filter")).toBe(filter);
    await expect(filter).toHaveValue("Al");

    // Under a transparent native header, the list clears that header as it
    // does without a slot, and the app header below it pads nothing more.
    const underNativeHeader = canvas.getByLabelText("Under a native header");
    await expect(
      within(underNativeHeader).getByRole("banner").getBoundingClientRect()
        .top - underNativeHeader.getBoundingClientRect().top,
    ).toBeCloseTo(48, 0);

    // The screen's own list header and the rows are the main landmark, the
    // app's chrome is beside it. An empty header slot keeps it.
    const main = listCanvas.getByRole("main");
    await expect(main).toContainElement(listCanvas.getByText("Contacts"));
    await expect(main).toContainElement(listCanvas.getByText("Aaron"));
    await expect(main).not.toContainElement(listCanvas.getByRole("banner"));
    await expect(main).not.toContainElement(
      listCanvas.getByRole("contentinfo"),
    );
    await expect(withoutHeaderCanvas.getByRole("main")).toBeInTheDocument();

    // Without a slot, the list may be in a shell which has its own landmark.
    await expect(canvas.getAllByRole("main")).toHaveLength(
      canvas.getAllByRole("contentinfo").length + 1,
    );

    // The rows rendered follow the scroll: down to the last one, then back in
    // the middle, where those of both ends are gone.
    const virtualized = canvas.getByLabelText("Virtualized list");
    const virtualizedCanvas = within(virtualized);
    await waitFor(
      () => {
        virtualized.scrollTop = virtualized.scrollHeight;
        return expect(
          virtualizedCanvas.getByText("Contact 299"),
        ).toBeInTheDocument();
      },
      { timeout: 10_000 },
    );
    virtualized.scrollTop = virtualized.scrollHeight / 2;
    await waitFor(() =>
      expect(virtualizedCanvas.queryByText("Contact 299")).toBeNull(),
    );
    const virtualizedBox = virtualized.getBoundingClientRect();
    const visibleRows = virtualizedCanvas
      .getAllByText(/^Contact \d+$/)
      .filter((row) => {
        const { top, bottom } = row.getBoundingClientRect();
        return bottom > virtualizedBox.top && top < virtualizedBox.bottom;
      });
    await expect(visibleRows.length).toBeGreaterThanOrEqual(4);

    // Paging stops on a row, wherever the scroll was left.
    const paged = canvas.getByLabelText("Paged list");
    const pagedCanvas = within(paged);
    const pagedHeaderHeight = pagedCanvas
      .getByRole("banner")
      .getBoundingClientRect().height;
    paged.scrollTop = pagedHeaderHeight + 300 + 60;
    await waitFor(() =>
      expect(paged.scrollTop).toBeCloseTo(pagedHeaderHeight + 300, 0),
    );

    // Inverted, the chrome is still upright.
    const invertedCanvas = within(canvas.getByLabelText("Inverted list"));
    await expect(
      invertedCanvas.getByText("Alouette").getBoundingClientRect().top,
    ).toBeLessThan(
      invertedCanvas.getByText("Messages").getBoundingClientRect().top,
    );
    await expect(
      invertedCanvas.getByText("© 2026 Alouette").getBoundingClientRect().top,
    ).toBeLessThan(
      invertedCanvas.getByText("Legal notice").getBoundingClientRect().top,
    );
  },
};
