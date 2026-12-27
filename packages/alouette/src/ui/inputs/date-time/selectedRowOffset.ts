export interface SelectedRow {
  row: number;
  rowHeight: number;
}

const rowsAbove = 2;

/** Where to scroll a list for its selected row to be the third one shown. */
export function selectedRowOffset({ row, rowHeight }: SelectedRow): number {
  return Math.max(0, row - rowsAbove) * rowHeight;
}
