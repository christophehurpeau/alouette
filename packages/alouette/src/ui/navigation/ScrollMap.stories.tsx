import { expect, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  type ComponentRef,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
} from "react";
import type { ScrollView as RNScrollView } from "react-native";
import { Button } from "../actions/Button";
import { Box } from "../containers/Box";
import { ScrollView } from "../primitives/ScrollView";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { StoryGrid } from "../story-components/StoryGrid";
import { ScrollMap, type ScrollMapProps } from "./ScrollMap";
import { ScrollMapMark } from "./ScrollMapMark";

type ThisStory = StoryObj<typeof ScrollMap>;

export default {
  title: "alouette/Navigation/ScrollMap",
  component: ScrollMap,
  parameters: {
    componentSubtitle:
      "A long content drawn to scale on a thin bar, with marks where something is worth seeing and a thumb over the part in view.",
    docs: {
      description: {
        component: `### Composition
~~~tsx
<ScrollView>
  <View id="diff">{lines}</View>
</ScrollView>
<ScrollMap aria-label="Changes" contentId="diff" total={320}>
  <ScrollMapMark start={12} size={8} accent="danger" lane="left" />
  <ScrollMapMark start={20} size={3} accent="success" lane="right" />
</ScrollMap>
~~~

- \`total\`, \`start\` and \`size\` share one unit, a number of lines typically: each unit takes the same height in the content
- A press or a drag scrolls. On web it follows the scroll by itself, of the window or of the scroll container around \`contentId\`
- Native follows no scroll: the app gives \`visibleStart\` and \`visibleSize\`, and scrolls from \`onScrollTo\`
- Two kinds of marks told apart by their color take a \`lane\` each`,
      },
    },
  },
} satisfies Meta<typeof ScrollMap>;

interface DemoLinesProps {
  count: number;
  kind?: "added" | "context" | "removed";
}

function DemoLines({ count, kind = "context" }: DemoLinesProps): ReactNode {
  const changed = kind !== "context";
  const accent = kind === "added" ? "success" : "danger";
  const sign = kind === "added" ? "+" : "-";
  return Array.from({ length: count }, (_, index) => (
    <Box
      key={index}
      accent={changed ? accent : undefined}
      className={
        changed
          ? "h-[20px] justify-center bg-surface px-s"
          : "h-[20px] justify-center px-s"
      }
    >
      <Text
        numberOfLines={1}
        className={
          changed
            ? "font-mono text-xs text-accent"
            : "font-mono text-xs text-muted"
        }
      >
        {`${changed ? sign : " "} const value = read(source);`}
      </Text>
    </Box>
  ));
}

const demoLineHeight = 20;

interface DemoContentProps extends Pick<ScrollMapProps, "aria-label"> {
  total: number;
  /** The lines of the content. */
  content: ReactNode;
  /** First line in view once mounted. */
  initialLine?: number;
  /** The marks of the map. */
  children?: ReactNode;
}

/** On native the app follows the scroll and moves it; web ignores both. */
function DemoContent({
  total,
  content,
  initialLine = 0,
  children,
  "aria-label": ariaLabel,
}: DemoContentProps): ReactNode {
  const contentId = useId();
  const scrollViewRef = useRef<ComponentRef<typeof RNScrollView>>(null);
  const [visibleStart, setVisibleStart] = useState(initialLine);
  const scrollToLine = (line: number): void => {
    scrollViewRef.current?.scrollTo({
      y: line * demoLineHeight,
      animated: false,
    });
  };
  const scrollToInitialLine = useEffectEvent(() => {
    scrollToLine(initialLine);
  });
  useEffect(() => {
    scrollToInitialLine();
  }, []);

  return (
    <View className="h-[240px] w-[320px] flex-row gap-xs">
      <ScrollView
        ref={scrollViewRef}
        className="shrink grow basis-0"
        scrollEventThrottle={16}
        onScroll={(event) => {
          setVisibleStart(event.nativeEvent.contentOffset.y / demoLineHeight);
        }}
      >
        <View id={contentId}>{content}</View>
      </ScrollView>
      <ScrollMap
        aria-label={ariaLabel}
        contentId={contentId}
        total={total}
        visibleStart={visibleStart}
        visibleSize={240 / demoLineHeight}
        onScrollTo={scrollToLine}
      >
        {children}
      </ScrollMap>
    </View>
  );
}

type DemoDiffProps = Partial<
  Pick<DemoContentProps, "aria-label" | "initialLine">
>;

function DemoDiff({
  "aria-label": ariaLabel = "Changes",
  initialLine,
}: DemoDiffProps): ReactNode {
  return (
    <DemoContent
      aria-label={ariaLabel}
      total={100}
      initialLine={initialLine}
      content={
        <>
          <DemoLines count={8} />
          <DemoLines count={4} kind="removed" />
          <DemoLines count={6} kind="added" />
          <DemoLines count={30} />
          <DemoLines count={12} kind="added" />
          <DemoLines count={20} />
          <DemoLines count={1} kind="removed" />
          <DemoLines count={1} kind="added" />
          <DemoLines count={17} />
          <DemoLines count={1} kind="removed" />
        </>
      }
    >
      <ScrollMapMark start={8} size={4} accent="danger" lane="left" />
      <ScrollMapMark start={12} size={6} accent="success" lane="right" />
      <ScrollMapMark start={48} size={12} accent="success" lane="right" />
      <ScrollMapMark start={80} accent="danger" lane="left" />
      <ScrollMapMark start={81} accent="success" lane="right" />
      <ScrollMapMark start={99} accent="danger" lane="left" />
    </DemoContent>
  );
}

export const PreviewScrollMapStory: ThisStory = {
  name: "ScrollMap Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { "aria-label": "Changes" },
  render: (args) => <DemoDiff aria-label={args["aria-label"]} />,
};

export const VariantsScrollMapStory: ThisStory = {
  name: "ScrollMap Variants",
  render: () => (
    <Story>
      <Story.Section title="Two lanes">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="At the start">
            <DemoDiff />
          </StoryGrid.Col>
          <StoryGrid.Col title="In the middle">
            <DemoDiff initialLine={44} />
          </StoryGrid.Col>
          <StoryGrid.Col title="At the end">
            <DemoDiff initialLine={88} />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Full width marks">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="Neutral">
            <DemoContent
              aria-label="Search results"
              total={60}
              content={<DemoLines count={60} />}
            >
              <ScrollMapMark start={4} />
              <ScrollMapMark start={22} />
              <ScrollMapMark start={25} />
              <ScrollMapMark start={51} />
            </DemoContent>
          </StoryGrid.Col>
          <StoryGrid.Col title="Accents">
            <DemoContent
              aria-label="Problems"
              total={60}
              content={<DemoLines count={60} />}
            >
              <ScrollMapMark start={2} size={4} accent="brand" />
              <ScrollMapMark start={14} size={4} accent="info" />
              <ScrollMapMark start={26} size={4} accent="success" />
              <ScrollMapMark start={38} size={4} accent="warning" />
              <ScrollMapMark start={50} size={4} accent="danger" />
            </DemoContent>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Sizes">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="Single lines of a long content">
            <DemoContent
              aria-label="Long content"
              total={600}
              content={<DemoLines count={600} />}
            >
              <ScrollMapMark start={0} accent="danger" />
              <ScrollMapMark start={300} accent="danger" />
              <ScrollMapMark start={599} accent="danger" />
            </DemoContent>
          </StoryGrid.Col>
          <StoryGrid.Col title="Nothing to scroll">
            <DemoContent
              aria-label="Short content"
              total={6}
              content={
                <>
                  <DemoLines count={2} />
                  <DemoLines count={4} kind="added" />
                </>
              }
            >
              <ScrollMapMark start={2} size={4} accent="success" />
            </DemoContent>
          </StoryGrid.Col>
          <StoryGrid.Col title="Half in view">
            <DemoContent
              aria-label="Half in view"
              total={24}
              content={<DemoLines count={24} />}
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="Content not loaded">
            <DemoContent
              aria-label="Content not loaded"
              total={60}
              content={null}
            />
          </StoryGrid.Col>
          <StoryGrid.Col title="No mark">
            <DemoContent
              aria-label="No mark"
              total={60}
              content={<DemoLines count={60} />}
            />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
    </Story>
  ),
};

/** The window scrolls, the map staying in view beside a content with a title. */
function WindowPage(): ReactNode {
  return (
    <View className="flex-row gap-m bg-screen p-l">
      <View className="shrink grow basis-0 gap-m">
        <Text className="font-heading-bold text-lg">Changed files</Text>
        <View id="window-content">
          <DemoLines count={40} />
          <DemoLines count={10} kind="removed" />
          <DemoLines count={20} kind="added" />
          <DemoLines count={80} />
        </View>
      </View>
      <ScrollMap
        aria-label="Changes"
        contentId="window-content"
        total={150}
        className="web:sticky web:top-l web:h-[calc(100dvh-48px)]"
      >
        <ScrollMapMark start={40} size={10} accent="danger" lane="left" />
        <ScrollMapMark start={50} size={20} accent="success" lane="right" />
      </ScrollMap>
    </View>
  );
}

export const PageScrollMapStory: ThisStory = {
  name: "ScrollMap Beside a Page",
  parameters: { reviewtools: { modes: ["light", "dark"] } },
  render: () => <WindowPage />,
};

/** Drawn with the bar, in the neutral scope before the marks. */
async function findThumb(map: HTMLElement): Promise<Element> {
  await waitFor(() => expect(map.children[0]!.children).toHaveLength(2));
  return map.children[0]!.children[1]!;
}

async function pressMap(
  map: HTMLElement,
  from: number,
  to: number,
): Promise<void> {
  const box = map.getBoundingClientRect();
  const at = (y: number) => ({
    clientX: box.left + box.width / 2,
    clientY: box.top + y,
  });
  await userEvent.pointer([
    { keys: "[MouseLeft>]", target: map, coords: at(from) },
    { target: map, coords: at(to) },
    { keys: "[/MouseLeft]", target: map, coords: at(to) },
  ]);
}

export const TestsScrollMapStory: ThisStory = {
  name: "ScrollMap Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Diff">
        <DemoDiff />
      </Story.Section>
      <Story.Section title="Short">
        <DemoContent
          aria-label="Short content"
          total={6}
          content={<DemoLines count={6} />}
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const map = canvas.getByRole("scrollbar", { name: "Changes" });
    const scroller = document.getElementById(
      map.getAttribute("aria-controls") ?? "",
    )?.parentElement?.parentElement;
    if (!scroller) throw new Error("expected a scroll container");
    const expectValue = (value: string): Promise<void> =>
      waitFor(() => expect(map).toHaveAttribute("aria-valuenow", value));

    await step("draws the part in view to scale", async () => {
      const thumbElement = await findThumb(map);
      const thumb = thumbElement.getBoundingClientRect();
      const box = map.getBoundingClientRect();
      await expect(box.height).toBe(240);
      // 12 lines out of 100, on a track of 228px, and 4px at each end.
      await expect(thumb.height).toBeCloseTo(35.36, 0);
      await expect(thumb.top - box.top).toBeCloseTo(2, 0);
    });

    await step("keeps every mark inside the bar", async () => {
      const marks = map.children[1]!.getBoundingClientRect();
      const drawn = [...map.children[1]!.querySelectorAll("div")]
        .map((element) => element.getBoundingClientRect())
        .filter(({ height }) => height > 0);
      await expect(drawn).toHaveLength(6);
      for (const { top, bottom, height } of drawn) {
        await expect(height).toBeGreaterThanOrEqual(3);
        await expect(top).toBeGreaterThanOrEqual(marks.top - 0.5);
        await expect(bottom).toBeLessThanOrEqual(marks.bottom + 0.5);
      }
    });

    await step("follows the scroll", async () => {
      scroller.scrollTop = scroller.scrollHeight;
      await expectValue("100");
      const box = map.getBoundingClientRect();
      const thumbElement = await findThumb(map);
      const thumb = thumbElement.getBoundingClientRect();
      await expect(box.bottom - thumb.bottom).toBeCloseTo(2, 0);
      scroller.scrollTop = 0;
      await expectValue("0");
    });

    await step("scrolls to where it is pressed", async () => {
      await pressMap(map, 120, 120);
      await expectValue("50");
      await expect(scroller.scrollTop).toBeCloseTo(880, -1);
    });

    await step("drags the thumb from where it is held", async () => {
      // On the thumb itself, a press moves nothing.
      await pressMap(map, 112, 112);
      await expect(scroller.scrollTop).toBeCloseTo(880, -1);
      await pressMap(map, 112, 400);
      await expectValue("100");
      await pressMap(map, 230, 130);
      await expect(scroller.scrollTop).toBeCloseTo(880, -1);
    });

    await step("has no thumb with nothing to scroll", async () => {
      const short = canvas.getByRole("scrollbar", { name: "Short content" });
      await expect(short.children[0]!.children).toHaveLength(1);
      await expect(short).toHaveAttribute("aria-valuenow", "0");
    });
  },
};

export const TestsPageScrollMapStory: ThisStory = {
  name: "ScrollMap Page Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => <WindowPage />,
  play: async ({ canvasElement }) => {
    const map = within(canvasElement).getByRole("scrollbar", {
      name: "Changes",
    });
    const content = document.getElementById("window-content")!;
    const expectValue = (value: string): Promise<void> =>
      waitFor(() => expect(map).toHaveAttribute("aria-valuenow", value));
    // Drawn once the map is measured.
    await findThumb(map);
    await expectValue("0");

    // The end of the content comes to the bottom of the window.
    const { height } = map.getBoundingClientRect();
    await pressMap(map, height - 2, height - 2);
    await expectValue("100");
    await expect(content.getBoundingClientRect().bottom).toBeCloseTo(
      window.innerHeight,
      0,
    );

    window.scrollTo({ top: 0, behavior: "instant" });
    await expectValue("0");
  },
};

/** A map rendered before its content, which is then resized and moved. */
function LateContent(): ReactNode {
  const [loaded, setLoaded] = useState(false);
  const [tall, setTall] = useState(false);
  const [titled, setTitled] = useState(false);
  return (
    <View className="gap-m">
      <Button
        text="Load"
        onPress={() => {
          setLoaded(true);
        }}
      />
      <Button
        text="Enlarge"
        onPress={() => {
          setTall(true);
        }}
      />
      <Button
        text="Add a title"
        onPress={() => {
          setTitled(true);
        }}
      />
      <View className="h-[200px] w-[320px] flex-row items-start gap-xs">
        <ScrollView
          className={tall ? "h-[200px] shrink grow" : "h-[100px] shrink grow"}
        >
          {titled ? (
            <Text className="h-[100px] font-heading-bold text-lg">Title</Text>
          ) : null}
          {loaded ? (
            <View id="late-content">
              <DemoLines count={20} />
            </View>
          ) : null}
        </ScrollView>
        <ScrollMap
          aria-label="Changes"
          contentId="late-content"
          total={20}
          className="h-[200px]"
        />
      </View>
    </View>
  );
}

export const TestsLateScrollMapStory: ThisStory = {
  name: "ScrollMap Late Content Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => <LateContent />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const map = canvas.getByRole("scrollbar", { name: "Changes" });
    await expect(map.children[0]!.children).toHaveLength(1);

    await userEvent.click(canvas.getByRole("button", { name: "Load" }));
    const thumb = await findThumb(map);
    // A quarter of a track of 188px, then half of it, and 4px at each end.
    await expect(thumb.getBoundingClientRect().height).toBeCloseTo(55, 0);
    await userEvent.click(canvas.getByRole("button", { name: "Enlarge" }));
    await waitFor(() =>
      expect(thumb.getBoundingClientRect().height).toBeCloseTo(102, 0),
    );
    // It pushes half of the visible part out of view.
    await userEvent.click(canvas.getByRole("button", { name: "Add a title" }));
    await waitFor(() =>
      expect(thumb.getBoundingClientRect().height).toBeCloseTo(55, 0),
    );
  },
};

/** `body` scrolls rather than the window, which `html` keeps from it. */
function scrollInBody(): () => void {
  const { documentElement, body } = document;
  const htmlStyle = documentElement.style.cssText;
  const bodyStyle = body.style.cssText;
  documentElement.style.cssText += "; height: 100%; overflow: hidden";
  body.style.cssText += "; height: 100%; overflow-y: auto";
  return () => {
    documentElement.style.cssText = htmlStyle;
    body.style.cssText = bodyStyle;
  };
}

export const TestsBodyScrollMapStory: ThisStory = {
  name: "ScrollMap Body Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  beforeEach: scrollInBody,
  render: () => <WindowPage />,
  play: async ({ canvasElement }) => {
    const map = within(canvasElement).getByRole("scrollbar", {
      name: "Changes",
    });
    await findThumb(map);
    const { height } = map.getBoundingClientRect();
    await pressMap(map, height - 2, height - 2);
    await waitFor(() => expect(map).toHaveAttribute("aria-valuenow", "100"));
    await expect(document.body.scrollTop).toBeGreaterThan(0);
    await expect(window.scrollY).toBe(0);
  },
};
