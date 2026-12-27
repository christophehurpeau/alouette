# Table

## Sorting

The table sorts nothing: the app holds the sort, orders its rows and tells the
header. Pass `sortDirection` to the sorted column only, and `onSortChange` to each
column that can be sorted.

```tsx
const [sort, setSort] = useState<{
  column: "customer" | "amount";
  direction: TableSortDirection;
}>({ column: "customer", direction: "ascending" });

<TableColumnHeader
  align="end"
  width={120}
  sortDirection={sort.column === "amount" ? sort.direction : undefined}
  onSortChange={(direction) => setSort({ column: "amount", direction })}
>
  Amount
</TableColumnHeader>;
```

A sort done by the server is the same code: the direction goes in the query. In an
app that is not in English, pass `ascendingLabel` and `descendingLabel`, read by the
screen readers of iOS and Android.

## Pressable rows

```tsx
<TableRow
  key={invoice.id}
  aria-label={`Open invoice ${invoice.number}`}
  onPress={() => router.push(`/invoices/${invoice.id}`)}
>
```

- Give it an `aria-label`: without one, it is announced by the contents of all its
  cells.
- A button or a menu in a cell takes its own press. On native, a screen reader
  reads the pressable row as one element and does not reach that control: offer the
  same action on the screen the row opens.
- The row is not a link. To open the destination in a new tab, put a `LinkText` in
  the first cell instead of an `onPress` on the row.

## Column widths

- `width` is fixed, in px, and includes the padding of the cell (12px a side).
- Without it a column shares what is left, by `flex` (1 by default), and never goes
  under `minWidth` (120 by default). Keep at least one flexible column, or a wide
  screen leaves the end of the rows empty.
- When the columns do not fit, the table scrolls sideways in its frame. On a phone,
  drop a secondary column rather than relying on it, with the same condition on the
  header and on the cells: `{isWide ? <TableCell>{invoice.date}</TableCell> : null}`.

A component of the app that wraps `TableColumnHeader` takes `width`, `flex`,
`minWidth` and `align` as its own props: the table reads them there.

```tsx
function SortHeader({ column, ...props }: SortHeaderProps) {
  const { sort, setSort } = useSort();
  return (
    <TableColumnHeader
      {...props}
      sortDirection={sort.column === column ? sort.direction : undefined}
      onSortChange={(direction) => setSort({ column, direction })}
    />
  );
}

<TableHeader>
  <SortHeader column="customer" flex={2}>
    Customer
  </SortHeader>
</TableHeader>;
```

## Cells

- Text is cut at its end on one line. `truncation="middle"` suits a path or an id
  whose end matters, `"none"` wraps.
- Other content is laid out by the app: `<Text numberOfLines={1} className="shrink
  text-sm">` beside an `Avatar`, in a `flex-row` `View`.
- A cell holding a control takes `className="py-0"`, or its padding makes the row
  higher than the others: `<TableCell className="py-0"><IconButton size="sm" … /></TableCell>`.
- A column of buttons shows no title: give its header an `aria-label`
  (`<TableColumnHeader width={76} align="end" aria-label="Actions" />`).

## Placement

The frame is a `surface` card. Inside another card, pass `className="surface-flat"`.
With nothing to show, render an `EmptyState` (alouette-feedback/SKILL.md) in place of
the table.
