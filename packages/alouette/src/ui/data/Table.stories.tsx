import { expect, fn, userEvent, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { DotsThreeVerticalRegularIcon } from "alouette-icons/phosphor-icons/DotsThreeVertical";
import { type ReactNode, useState } from "react";
import { IconButton } from "../actions/IconButton";
import { Box } from "../containers/Box";
import { DensityScope } from "../containers/DensityScope";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { Avatar } from "./Avatar";
import { Badge } from "./Badge";
import { Table, type TableProps } from "./Table";
import { TableBody } from "./TableBody";
import { TableCell } from "./TableCell";
import { TableColumnHeader } from "./TableColumnHeader";
import { TableHeader } from "./TableHeader";
import { TableRow } from "./TableRow";
import type { TableSortDirection } from "./tableColumns";

type ThisStory = StoryObj<typeof Table>;

export default {
  title: "alouette/Data/Table",
  component: Table,
  parameters: {
    componentSubtitle:
      "Tabular data: rows whose values line up under a header, sorted by the app and optionally pressable",
    docs: {
      description: {
        component: `### Columns
Each \`TableColumnHeader\` sizes and aligns its whole column: \`width\` for a fixed one, \`flex\` and \`minWidth\` for a share of the rest, \`align="end"\` for numbers. When the columns do not fit, the table scrolls sideways inside its frame.

### Usage
~~~tsx
<Table caption="Invoices">
  <TableHeader>
    <TableColumnHeader flex={2} sortDirection={direction} onSortChange={setDirection}>
      Customer
    </TableColumnHeader>
    <TableColumnHeader width={120} align="end">Amount</TableColumnHeader>
  </TableHeader>
  <TableBody>
    <TableRow aria-label="Open invoice 128" onPress={openInvoice}>
      <TableCell>alouette</TableCell>
      <TableCell>1,250.00</TableCell>
    </TableRow>
  </TableBody>
</Table>
~~~`,
      },
    },
  },
  argTypes: {
    caption: { control: "text" },
    children: { control: false },
  },
} satisfies Meta<typeof Table>;

interface InvoicesTableProps extends Omit<TableProps, "children"> {
  onOpen?: (invoice: string) => void;
}

function InvoicesTable({ onOpen, ...props }: InvoicesTableProps): ReactNode {
  const pressProps = (
    invoice: string,
  ): { "aria-label"?: string; onPress?: () => void } =>
    onOpen
      ? {
          "aria-label": `Open invoice ${invoice}`,
          onPress: () => {
            onOpen(invoice);
          },
        }
      : {};
  return (
    <Table {...props}>
      <TableHeader>
        <TableColumnHeader width={100}>Invoice</TableColumnHeader>
        <TableColumnHeader flex={2}>Customer</TableColumnHeader>
        <TableColumnHeader width={120}>Status</TableColumnHeader>
        <TableColumnHeader width={120} align="end">
          Amount
        </TableColumnHeader>
      </TableHeader>
      <TableBody>
        <TableRow {...pressProps("126")}>
          <TableCell>126</TableCell>
          <TableCell>alouette</TableCell>
          <TableCell>
            <Badge accent="success" size="sm">
              Paid
            </Badge>
          </TableCell>
          <TableCell>1,250.00</TableCell>
        </TableRow>
        <TableRow {...pressProps("127")}>
          <TableCell>127</TableCell>
          <TableCell>octo-org</TableCell>
          <TableCell>
            <Badge accent="danger" size="sm">
              Overdue
            </Badge>
          </TableCell>
          <TableCell>89.90</TableCell>
        </TableRow>
        <TableRow {...pressProps("128")}>
          <TableCell>128</TableCell>
          <TableCell>alouette</TableCell>
          <TableCell>
            <Badge accent="neutral" size="sm">
              Draft
            </Badge>
          </TableCell>
          <TableCell>12,400.00</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

function SortablePackagesTable({
  defaultColumn = "name",
}: {
  defaultColumn?: "downloads" | "name" | undefined;
}): ReactNode {
  const [sort, setSort] = useState<{
    column: "downloads" | "name";
    direction: TableSortDirection;
  }>({ column: defaultColumn, direction: "ascending" });
  const packages = [
    { name: "alouette-icons", downloads: 5400 },
    { name: "alouette", downloads: 9100 },
    { name: "alouette-editor", downloads: 760 },
  ].toSorted((a, b) => {
    const order =
      sort.column === "name"
        ? a.name.localeCompare(b.name)
        : a.downloads - b.downloads;
    return sort.direction === "ascending" ? order : -order;
  });

  return (
    <Table aria-label="Packages">
      <TableHeader>
        <TableColumnHeader
          sortDirection={sort.column === "name" ? sort.direction : undefined}
          onSortChange={(direction) => {
            setSort({ column: "name", direction });
          }}
        >
          Package
        </TableColumnHeader>
        <TableColumnHeader>License</TableColumnHeader>
        <TableColumnHeader
          align="end"
          sortDirection={
            sort.column === "downloads" ? sort.direction : undefined
          }
          onSortChange={(direction) => {
            setSort({ column: "downloads", direction });
          }}
        >
          Downloads
        </TableColumnHeader>
      </TableHeader>
      <TableBody>
        {packages.map(({ name, downloads }) => (
          <TableRow key={name}>
            <TableCell>{name}</TableCell>
            <TableCell>MIT</TableCell>
            <TableCell>{downloads}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function MembersTable({
  onOpen,
  onMore,
}: {
  onOpen: () => void;
  onMore: () => void;
}): ReactNode {
  return (
    <Table caption="Members">
      <TableHeader>
        <TableColumnHeader flex={2} minWidth={180}>
          Name
        </TableColumnHeader>
        <TableColumnHeader>Role</TableColumnHeader>
        <TableColumnHeader width={76} align="end" aria-label="Actions" />
      </TableHeader>
      <TableBody>
        <TableRow aria-label="Open Ada Lovelace" onPress={onOpen}>
          <TableCell>
            <View className="flex-row items-center gap-xs">
              <Avatar size="sm" name="Ada Lovelace" />
              <Text numberOfLines={1} className="shrink font-body-bold text-sm">
                Ada Lovelace
              </Text>
            </View>
          </TableCell>
          <TableCell>Owner</TableCell>
          <TableCell className="py-0">
            <IconButton
              size="sm"
              variant="soft"
              aria-label="More actions for Ada Lovelace"
              icon={<DotsThreeVerticalRegularIcon />}
              onPress={onMore}
            />
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell>
            <View className="flex-row items-center gap-xs">
              <Avatar size="sm" name="Grace Hopper" />
              <Text numberOfLines={1} className="shrink font-body-bold text-sm">
                Grace Hopper
              </Text>
            </View>
          </TableCell>
          <TableCell>Invited</TableCell>
          <TableCell />
        </TableRow>
      </TableBody>
    </Table>
  );
}

function LongContentTable(): ReactNode {
  return (
    <Table caption="Deployments of the alouette documentation, all environments">
      <TableHeader>
        <TableColumnHeader
          sortDirection="descending"
          minWidth={100}
          onSortChange={fn()}
        >
          Last deployed version
        </TableColumnHeader>
        <TableColumnHeader width={110} align="end" onSortChange={fn()}>
          Total duration
        </TableColumnHeader>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>feat/table-with-a-very-long-branch-name</TableCell>
          <TableCell>1,204,332,100 ms</TableCell>
        </TableRow>
        <TableRow onPress={fn()}>
          <TableCell truncation="middle">
            packages/alouette/src/ui/data/Table.tsx
          </TableCell>
          <TableCell>92 ms</TableCell>
        </TableRow>
        <TableRow>
          <TableCell truncation="none">
            The build stopped before the end of the type check
          </TableCell>
          <TableCell>4,010 ms</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

function WideTable(): ReactNode {
  return (
    <Table aria-label="Releases">
      <TableHeader>
        <TableColumnHeader width={160}>Package</TableColumnHeader>
        <TableColumnHeader width={120}>Version</TableColumnHeader>
        <TableColumnHeader width={160}>Released</TableColumnHeader>
        <TableColumnHeader minWidth={200}>Author</TableColumnHeader>
        <TableColumnHeader width={120} align="end">
          Size
        </TableColumnHeader>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>alouette</TableCell>
          <TableCell>18.0.0</TableCell>
          <TableCell>12 August 2026</TableCell>
          <TableCell>Ada Lovelace</TableCell>
          <TableCell>412 kB</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>alouette-icons</TableCell>
          <TableCell>18.0.0</TableCell>
          <TableCell>12 August 2026</TableCell>
          <TableCell>Grace Hopper</TableCell>
          <TableCell>96 kB</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

export const TablePreviewStory: ThisStory = {
  name: "Table Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { caption: "Invoices" },
  render: ({ children, ...args }) => <InvoicesTable {...args} />,
};

export const TableVariantsStory: ThisStory = {
  name: "Table Variants",
  render: () => (
    <Story>
      <Story.Section title="Plain">
        <InvoicesTable aria-label="Invoices" />
      </Story.Section>
      <Story.Section title="Caption">
        <InvoicesTable caption="Invoices" />
      </Story.Section>
      <Story.Section title="Sortable">
        <SortablePackagesTable />
        <SortablePackagesTable defaultColumn="downloads" />
      </Story.Section>
      <Story.Section title="Pressable rows">
        <InvoicesTable aria-label="Invoices" onOpen={fn()} />
      </Story.Section>
      <Story.Section title="Elements in cells">
        <MembersTable onOpen={fn()} onMore={fn()} />
      </Story.Section>
      <Story.Section title="Long content">
        <View className="w-[320px]">
          <LongContentTable />
        </View>
      </Story.Section>
      <Story.Section title="Wider than its frame">
        <View className="w-[480px] max-w-full">
          <WideTable />
        </View>
      </Story.Section>
      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <InvoicesTable aria-label="Invoices" onOpen={fn()} />
        </DensityScope>
      </Story.Section>
      <Story.Section title="Flat, inside a card">
        <Box className="surface">
          <InvoicesTable aria-label="Invoices" className="surface-flat" />
        </Box>
      </Story.Section>
      <Story.Section title="Accent">
        <InvoicesTable accent="brand" caption="Invoices" onOpen={fn()} />
      </Story.Section>
    </Story>
  ),
};

function columnBounds(cell: HTMLElement): [number, number] {
  const { left, right } = cell.getBoundingClientRect();
  return [Math.round(left), Math.round(right)];
}

export const TableSemanticsTestsStory: ThisStory = {
  name: "Table Semantics Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Comfortable">
        <InvoicesTable caption="Invoices" />
      </Story.Section>
      <Story.Section title="Compact">
        <DensityScope density="compact">
          <InvoicesTable aria-label="Compact invoices" />
        </DensityScope>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const table = within(canvas.getByRole("table", { name: "Invoices" }));

    const rows = table.getAllByRole("row");
    await expect(rows).toHaveLength(4);
    await expect(table.getAllByRole("rowgroup")).toHaveLength(2);
    const headers = table.getAllByRole("columnheader");
    await expect(headers.map((header) => header.textContent)).toEqual([
      "Invoice",
      "Customer",
      "Status",
      "Amount",
    ]);
    // Nothing sorts here, so no column says it can be sorted.
    await expect(headers[0]).not.toHaveAttribute("aria-sort");

    for (const row of rows.slice(1)) {
      const cells = within(row).getAllByRole("cell");
      await expect(cells.map(columnBounds)).toEqual(headers.map(columnBounds));
    }

    const [headerRow, firstRow] = rows;
    await expect(headerRow!.offsetHeight).toBe(44);
    await expect(firstRow!.offsetHeight).toBe(44);
    const compact = within(
      canvas.getByRole("table", { name: "Compact invoices" }),
    );
    for (const row of compact.getAllByRole("row")) {
      await expect(row.offsetHeight).toBe(36);
    }
  },
};

export const TableSortTestsStory: ThisStory = {
  name: "Table Sort Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Sortable">
        <SortablePackagesTable />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const firstCells = (): (string | null)[] =>
      canvas
        .getAllByRole("row")
        .slice(1)
        .map((row) => within(row).getAllByRole("cell")[0]!.textContent);
    const packageHeader = canvas.getByRole("columnheader", { name: "Package" });
    const downloadsHeader = canvas.getByRole("columnheader", {
      name: "Downloads",
    });

    await expect(packageHeader).toHaveAttribute("aria-sort", "ascending");
    await expect(downloadsHeader).toHaveAttribute("aria-sort", "none");
    await expect(
      canvas.getByRole("columnheader", { name: "License" }),
    ).not.toHaveAttribute("aria-sort");
    await expect(firstCells()).toEqual([
      "alouette",
      "alouette-editor",
      "alouette-icons",
    ]);

    const packageButton = canvas.getByRole("button", { name: "Package" });
    await expect(packageButton.offsetHeight).toBeGreaterThanOrEqual(44);
    await userEvent.click(packageButton);
    await expect(packageHeader).toHaveAttribute("aria-sort", "descending");
    await expect(firstCells()).toEqual([
      "alouette-icons",
      "alouette-editor",
      "alouette",
    ]);

    await userEvent.tab();
    await expect(
      canvas.getByRole("button", { name: "Downloads" }),
    ).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(downloadsHeader).toHaveAttribute("aria-sort", "ascending");
    await expect(packageHeader).toHaveAttribute("aria-sort", "none");
    await expect(firstCells()).toEqual([
      "alouette-editor",
      "alouette-icons",
      "alouette",
    ]);
  },
};

function PressCounter(): ReactNode {
  const [opened, setOpened] = useState(0);
  const [more, setMore] = useState(0);
  return (
    <>
      <MembersTable
        onOpen={() => {
          setOpened(opened + 1);
        }}
        onMore={() => {
          setMore(more + 1);
        }}
      />
      <Text>{`opened ${opened}, more ${more}`}</Text>
    </>
  );
}

export const TableRowPressTestsStory: ThisStory = {
  name: "Table Row Press Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Pressable row">
        <PressCounter />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const row = canvas.getByRole("row", { name: "Open Ada Lovelace" });
    const moreButton = canvas.getByRole("button", {
      name: "More actions for Ada Lovelace",
    });

    await userEvent.click(canvas.getByText("Owner"));
    await expect(canvas.getByText("opened 1, more 0")).toBeInTheDocument();

    // A control in a cell keeps its press, by pointer and by keyboard.
    await userEvent.click(moreButton);
    await expect(canvas.getByText("opened 1, more 1")).toBeInTheDocument();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText("opened 1, more 2")).toBeInTheDocument();

    await userEvent.tab({ shift: true });
    await expect(row).toHaveFocus();
    await expect(getComputedStyle(row).outlineWidth).toBe("2px");
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText("opened 2, more 2")).toBeInTheDocument();

    // Weighted columns: the padding of a cell does not count in its share.
    const headers = canvas.getAllByRole("columnheader").map(columnBounds);
    await expect(within(row).getAllByRole("cell").map(columnBounds)).toEqual(
      headers,
    );

    // The caret takes no room: a row that is not pressable lines up with it.
    const invited = canvas.getByRole("cell", { name: "Invited" });
    const owner = canvas.getByRole("cell", { name: "Owner" });
    await expect(columnBounds(invited)).toEqual(columnBounds(owner));
    // Nor does the button make its row higher.
    const [, , invitedRow] = canvas.getAllByRole("row");
    await expect(row.offsetHeight).toBe(invitedRow!.offsetHeight);
  },
};

export const TableOverflowTestsStory: ThisStory = {
  name: "Table Overflow Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Wider than its frame">
        <View role="group" aria-label="Narrow frame" className="w-[320px]">
          <WideTable />
        </View>
      </Story.Section>
      <Story.Section title="Long content">
        <View className="w-[320px]">
          <LongContentTable />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const frame = canvas.getByRole("group", { name: "Narrow frame" });
    const table = canvas.getByRole("table", { name: "Releases" });

    // The table keeps the widths of its columns, and its frame its own.
    await expect(table.offsetWidth).toBe(160 + 120 + 160 + 200 + 120 + 24);
    await expect(frame.scrollWidth).toBe(320);

    // A long text is cut in its column instead of widening it.
    const longTable = canvas.getByRole("table", { name: /^Deployments/ });
    await expect(longTable.offsetWidth).toBeLessThanOrEqual(320);
    const longText = canvas.getByText(/^feat\/table-with/);
    await expect(longText.scrollWidth).toBeGreaterThan(longText.clientWidth);

    // A browser lets the keyboard focus the scroller, which holds no control
    // (`userEvent.tab()` does not know it), and its frame shows the focus.
    const scroller = table.parentElement!.parentElement!;
    await expect(scroller.scrollWidth).toBe(table.offsetWidth);
    scroller.focus();
    await expect(scroller).toHaveFocus();
    await expect(getComputedStyle(scroller).outlineWidth).toBe("0px");
    const frameStyle = getComputedStyle(scroller.parentElement!);
    await expect(frameStyle.outlineWidth).toBe("2px");
    // At once, not faded in from the text color: the ink of the light mode.
    await expect(frameStyle.outlineColor).toBe("rgb(38, 38, 38)");
  },
};
