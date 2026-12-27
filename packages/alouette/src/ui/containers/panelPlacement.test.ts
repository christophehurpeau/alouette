import { beforeEach, describe, expect, it } from "vitest";
import { panelPlacementFor } from "./panelPlacement.ts";

const room = { width: 300, height: 200 };

function triggerAt(left: number, top: number): HTMLElement {
  const trigger = document.createElement("button");
  trigger.getBoundingClientRect = () => new DOMRect(left, top, 100, 40);
  return trigger;
}

describe("panelPlacementFor", () => {
  beforeEach(() => {
    window.innerWidth = 1000;
    window.innerHeight = 800;
  });

  it.each(["top", "bottom", "left", "right"] as const)(
    "opens on the asked %s with room around",
    (side) => {
      expect(panelPlacementFor(triggerAt(450, 380), side, room)).toEqual({
        side,
        align: "start",
      });
    },
  );

  it("flips to the side with more room", () => {
    expect(panelPlacementFor(triggerAt(450, 20), "top", room).side).toBe(
      "bottom",
    );
    expect(panelPlacementFor(triggerAt(450, 740), "bottom", room).side).toBe(
      "top",
    );
    expect(panelPlacementFor(triggerAt(20, 380), "left", room).side).toBe(
      "right",
    );
    expect(panelPlacementFor(triggerAt(880, 380), "right", room).side).toBe(
      "left",
    );
  });

  it("keeps the asked side when the other one has no more room", () => {
    window.innerHeight = 300;
    expect(panelPlacementFor(triggerAt(450, 150), "top", room).side).toBe(
      "top",
    );
  });

  it("opens above when neither side of the trigger has room", () => {
    window.innerWidth = 375;
    expect(panelPlacementFor(triggerAt(130, 380), "left", room)).toEqual({
      side: "top",
      align: "end",
    });
  });
});
