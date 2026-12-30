import { describe, expect, it } from "vitest";
import { Fragment } from "react";
import {
  type TableColumnLayoutProps,
  flattenCells,
  getCellText,
  getTableMinWidth,
  nextSortDirection,
  resolveTableColumns,
} from "./tableColumns.ts";

function Column(_: TableColumnLayoutProps): null {
  return null;
}

describe("flattenCells", () => {
  it("opens fragments and drops what a condition leaves out", () => {
    const cells = flattenCells([
      <Column key="a" width={1} />,
      false,
      null,
      <Fragment key="b">
        <Column width={2} />
        <Column width={3} />
      </Fragment>,
    ]);
    expect(cells).toHaveLength(3);
  });
});

describe("resolveTableColumns", () => {
  it("fixes the columns with a width and shares the rest by weight", () => {
    const columns = resolveTableColumns([
      <Column key="fixed" width={80} align="end" />,
      <Column key="weighted" flex={2} minWidth={200} />,
      <Column key="default" />,
    ]);
    expect(columns).toEqual([
      {
        style: { width: 80, flexGrow: 0, flexShrink: 0 },
        align: "end",
        minWidth: 80,
      },
      {
        style: { flexGrow: 2, flexShrink: 1, flexBasis: 0, minWidth: 200 },
        align: "start",
        minWidth: 200,
      },
      {
        style: { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 120 },
        align: "start",
        minWidth: 120,
      },
    ]);
    expect(getTableMinWidth(columns)).toBe(80 + 200 + 120 + 24);
  });
});

describe("nextSortDirection", () => {
  it("starts ascending, then alternates", () => {
    expect(nextSortDirection(undefined)).toBe("ascending");
    expect(nextSortDirection("ascending")).toBe("descending");
    expect(nextSortDirection("descending")).toBe("ascending");
  });
});

describe("getCellText", () => {
  it("joins text and numbers", () => {
    expect(getCellText([3, " files"])).toBe("3 files");
    expect(getCellText(0)).toBe("0");
  });

  it("leaves an empty cell and elements alone", () => {
    expect(getCellText(null)).toBeUndefined();
    expect(getCellText(["a", <Column key="b" />])).toBeUndefined();
  });
});
