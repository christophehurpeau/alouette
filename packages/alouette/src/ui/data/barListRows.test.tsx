import { describe, expect, it } from "vitest";
import type { ReactNode } from "react";
import {
  type BarListRowProps,
  barRatio,
  summarizeBarListRows,
  valueShapeOf,
} from "./barListRows.ts";

function Row(_props: BarListRowProps): ReactNode {
  return null;
}

function Link({ children }: { href: string; children: ReactNode }): ReactNode {
  return children;
}

function OpaqueRow(): ReactNode {
  return <Row value={100} />;
}

describe("barRatio", () => {
  it("is the share of the max", () => {
    expect(barRatio(25, 100)).toBe(0.25);
    expect(barRatio(100, 100)).toBe(1);
  });

  it("draws nothing for a zero, negative or invalid value", () => {
    expect(barRatio(0, 100)).toBe(0);
    expect(barRatio(-5, 100)).toBe(0);
    expect(barRatio(Number.NaN, 100)).toBe(0);
  });

  it("draws nothing without a positive max", () => {
    expect(barRatio(5, 0)).toBe(0);
    expect(barRatio(5, -1)).toBe(0);
  });

  it("stops at the end of the track", () => {
    expect(barRatio(150, 100)).toBe(1);
  });
});

it("gives values of the same width the same shape", () => {
  expect(valueShapeOf("1,204")).toBe("0,000");
  expect(valueShapeOf("38%")).toBe(valueShapeOf("12%"));
});

describe("summarizeBarListRows", () => {
  it("reads the largest value and the distinct shapes", () => {
    expect(
      summarizeBarListRows(
        [
          <Row key="a" value={1204} valueLabel="1,204" />,
          <Row key="b" value={980} />,
          <Row key="c" value={312} />,
        ],
        Row,
      ),
    ).toEqual({ max: 1204, valueShapes: "0,000\n000", interactive: false });
  });

  it("never takes a max below zero", () => {
    expect(summarizeBarListRows(<Row value={-3} />, Row).max).toBe(0);
    expect(summarizeBarListRows(null, Row).max).toBe(0);
  });

  it("skips a conditional row", () => {
    expect(summarizeBarListRows([false, null], Row).valueShapes).toBe("");
  });

  it("finds a row in a fragment and in a link, which makes it interactive", () => {
    expect(
      summarizeBarListRows(
        <>
          <Row value={2} />
          <Link href="/pricing">
            <Row value={7} />
          </Link>
        </>,
        Row,
      ),
    ).toEqual({ max: 7, valueShapes: "0", interactive: true });
  });

  it("is interactive as soon as one row is", () => {
    expect(
      summarizeBarListRows(<Row value={1} onPress={() => {}} />, Row)
        .interactive,
    ).toBe(true);
    expect(
      summarizeBarListRows(<Row value={1} href="/" />, Row).interactive,
    ).toBe(true);
  });

  it("does not see a row rendered by another component", () => {
    expect(summarizeBarListRows(<OpaqueRow />, Row).max).toBe(0);
  });
});
