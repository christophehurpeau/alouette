import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useState } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { Box } from "../containers/Box";
import { DensityScope } from "../containers/DensityScope";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story, neutralAndAccents } from "../story-components/Story";
import { Pagination } from "./Pagination";

type ThisStory = StoryObj<typeof Pagination>;

export default {
  title: "alouette/Navigation/Pagination",
  component: Pagination,
  parameters: {
    componentSubtitle:
      "Moves between the pages of a paged list or table. Below the width its pages need, they give way to a summary of the current one.",
  },
  argTypes: {
    page: { control: "number" },
    pageCount: { control: "number" },
    siblingCount: {
      control: "number",
      table: { defaultValue: { summary: "1" } },
    },
    variant: { control: "inline-radio", options: ["numbered", "summary"] },
    accent: { control: "select", options: neutralAndAccents },
    disabled: { control: "boolean" },
    "aria-label": {
      control: "text",
      table: { defaultValue: { summary: "Pagination" } },
    },
  },
} satisfies Meta<typeof Pagination>;

export const PaginationPreviewStory: ThisStory = {
  name: "Pagination Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { defaultPage: 5, pageCount: 12, onPageChange: fn() },
};

function AccentPagination({ accent }: { accent: AccentOrNeutral }): ReactNode {
  return (
    <Story.SubSection withSurface title={accent}>
      <Pagination
        accent={accent}
        aria-label={`Accent ${accent}`}
        defaultPage={5}
        pageCount={12}
      />
    </Story.SubSection>
  );
}

export const PaginationVariantsStory: ThisStory = {
  name: "Pagination Variants",
  render: () => (
    <Story>
      <Story.Section title="Few pages">
        <Pagination aria-label="Single page" pageCount={1} />
        <Pagination aria-label="Three pages" defaultPage={2} pageCount={3} />
        <Pagination aria-label="Seven pages" defaultPage={4} pageCount={7} />
      </Story.Section>

      <Story.Section title="Many pages">
        <Pagination aria-label="At the start" pageCount={12} />
        <Pagination aria-label="In the middle" defaultPage={6} pageCount={12} />
        <Pagination aria-label="At the end" defaultPage={12} pageCount={12} />
      </Story.Section>

      <Story.Section title="Sibling count">
        <Pagination
          aria-label="No sibling"
          defaultPage={6}
          pageCount={12}
          siblingCount={0}
        />
        <Pagination
          aria-label="Two siblings"
          defaultPage={10}
          pageCount={20}
          siblingCount={2}
        />
      </Story.Section>

      <Story.Section title="Large numbers">
        <Pagination
          aria-label="Large numbers"
          defaultPage={1024}
          pageCount={12_000}
        />
      </Story.Section>

      <Story.Section title="Summary">
        <Box className="surface surface-sm w-[320px]">
          <Pagination
            aria-label="Summary"
            className="justify-between"
            defaultPage={3}
            pageCount={12}
            variant="summary"
          />
        </Box>
        <Box className="surface surface-sm w-[260px]">
          <Pagination
            aria-label="Long summary"
            className="justify-between"
            defaultPage={3}
            pageCount={12}
            summaryLabel={(page, count) => `Results page ${page} of ${count}`}
            variant="summary"
          />
        </Box>
      </Story.Section>

      <Story.Section title="Disabled">
        <Pagination
          disabled
          aria-label="Disabled"
          defaultPage={5}
          pageCount={12}
        />
        <Pagination
          disabled
          aria-label="Disabled summary"
          defaultPage={5}
          pageCount={12}
          variant="summary"
        />
      </Story.Section>

      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <Pagination aria-label="Compact" defaultPage={5} pageCount={12} />
        </DensityScope>
      </Story.Section>

      <Story.Section title="Accents">
        {neutralAndAccents.map((accent) => (
          <AccentPagination key={accent} accent={accent} />
        ))}
      </Story.Section>
    </Story>
  ),
};

/** Below `sm`, the pages of a long list give way to the summary. */
export const PaginationPhoneStory: ThisStory = {
  name: "Pagination Phone",
  parameters: {
    viewport: {
      options: {
        phone: {
          name: "Phone (375px)",
          styles: { width: "375px", height: "667px" },
          type: "mobile",
        },
      },
    },
  },
  globals: { viewport: { value: "phone", isRotated: false } },
  render: () => (
    <Story>
      <Story.Section title="Few pages">
        <Pagination aria-label="Four pages" defaultPage={2} pageCount={4} />
      </Story.Section>
      <Story.Section title="Many pages">
        <Pagination aria-label="Twelve pages" defaultPage={3} pageCount={12} />
        <Pagination
          aria-label="Spread"
          className="justify-between"
          defaultPage={3}
          pageCount={12}
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.clientWidth).toBe(375);
    const canvas = within(canvasElement);

    const [few] = canvas.getAllByRole("navigation", { name: "Four pages" });
    const [many] = canvas.getAllByRole("navigation", { name: "Twelve pages" });
    if (!few || !many) throw new Error("missing pagination");

    await expect(
      within(few).getAllByRole("button", { name: /^Page/ }),
    ).toHaveLength(4);
    await expect(
      within(many).queryByRole("button", { name: /^Page/ }),
    ).toBeNull();
    await expect(within(many).getByText("3 of 12")).toBeVisible();

    // One line, inside the screen.
    for (const nav of [few, many]) {
      const controls = within(nav).getAllByRole("button");
      for (const control of controls) {
        const box = control.getBoundingClientRect();
        await expect(box.top).toBe(controls[0]!.getBoundingClientRect().top);
        await expect(box.right).toBeLessThanOrEqual(375);
      }
    }

    await userEvent.click(
      within(many).getByRole("button", { name: "Next page" }),
    );
    await expect(within(many).getByText("4 of 12")).toBeVisible();
    await userEvent.click(
      within(many).getByRole("button", { name: "Previous page" }),
    );
    await expect(within(many).getByText("3 of 12")).toBeVisible();
  },
};

function PaginationRouterDemo(): ReactNode {
  const [page, setPage] = useState(1);
  return (
    <View className="gap-m items-start">
      <Pagination
        aria-label="Router"
        getHref={(target) => `/reports?page=${target}`}
        page={page}
        pageCount={12}
        onPageChange={setPage}
      />
      <Text>{`route: /reports?page=${page}`}</Text>
    </View>
  );
}

export const PaginationTestsStory: ThisStory = {
  name: "Pagination Tests",
  parameters: {
    chromatic: { disableSnapshot: true },
    viewport: {
      options: {
        desktop: {
          name: "Desktop (1024px)",
          styles: { width: "1024px", height: "768px" },
          type: "desktop",
        },
      },
    },
  },
  globals: { viewport: { value: "desktop", isRotated: false } },
  args: { onPageChange: fn() },
  render: ({ onPageChange }) => (
    <Story noDarkMode>
      <Story.Section title="Uncontrolled">
        <Pagination
          aria-label="Uncontrolled"
          defaultPage={2}
          pageCount={12}
          onPageChange={onPageChange}
        />
      </Story.Section>
      <Story.Section title="Links">
        <PaginationRouterDemo />
      </Story.Section>
      <Story.Section title="Out of range">
        <Pagination aria-label="Shrunk list" page={9} pageCount={3} />
        <Pagination aria-label="Empty list" pageCount={0} />
      </Story.Section>
      <Story.Section title="Disabled">
        <Pagination
          disabled
          aria-label="Disabled"
          defaultPage={2}
          getHref={(target) => `/reports?page=${target}`}
          pageCount={3}
        />
      </Story.Section>
      <Story.Section title="Widest at its breakpoint">
        <Pagination
          aria-label="Three digits"
          defaultPage={500}
          pageCount={999}
        />
        <Pagination
          aria-label="Five digits"
          defaultPage={10_240}
          pageCount={12_000}
        />
      </Story.Section>
      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <Pagination aria-label="Compact" pageCount={3} />
        </DensityScope>
      </Story.Section>
    </Story>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const pagination = (name: string) =>
      within(canvas.getByRole("navigation", { name }));

    const uncontrolled = pagination("Uncontrolled");
    const button = (name: string) => uncontrolled.getByRole("button", { name });
    const pages = () =>
      uncontrolled
        .getAllByRole("button", { name: /^Page/ })
        .map((page) => page.textContent)
        .join(" ");
    const expectCurrent = async (page: number) => {
      for (const element of uncontrolled.getAllByRole("button", {
        name: /^Page/,
      })) {
        if (element.textContent === String(page)) {
          await expect(element).toHaveAttribute("aria-current", "page");
        } else {
          await expect(element).not.toHaveAttribute("aria-current");
        }
      }
    };

    await expect(pages()).toBe("1 2 3 4 5 12");
    await expectCurrent(2);
    // The ellipsis is no item to assistive tech.
    await expect(uncontrolled.getAllByRole("listitem")).toHaveLength(6);

    // Every control is a 44px target.
    for (const control of uncontrolled.getAllByRole("button")) {
      const box = control.getBoundingClientRect();
      await expect(box.height).toBe(44);
      await expect(box.width).toBeGreaterThanOrEqual(44);
    }

    // The previous control goes to the first page, then is disabled.
    await userEvent.click(button("Previous page"));
    await expect(args.onPageChange).toHaveBeenLastCalledWith(1);
    await expectCurrent(1);
    await expect(button("Previous page")).toBeDisabled();

    // The current page does not report itself again.
    await userEvent.click(button("Page 1"));
    await expect(args.onPageChange).toHaveBeenCalledTimes(1);

    // Each page is its own Tab stop, the disabled control and the ellipsis
    // are none, and Enter selects the focused page.
    await expect(button("Page 1")).toHaveFocus();
    for (const name of ["Page 2", "Page 3", "Page 4", "Page 5", "Page 12"]) {
      await userEvent.tab();
      await expect(button(name)).toHaveFocus();
    }
    await expect(getComputedStyle(button("Page 12")).outlineWidth).toBe("2px");
    await userEvent.tab({ shift: true });
    await userEvent.keyboard("{Enter}");
    await expect(args.onPageChange).toHaveBeenLastCalledWith(5);
    await expectCurrent(5);
    await expect(pages()).toBe("1 4 5 6 12");
    // The pressed page keeps the focus while the pages around it change.
    await expect(button("Page 5")).toHaveFocus();

    // The next control stays under the pointer from page to page.
    const nextLeft = button("Next page").getBoundingClientRect().left;
    await userEvent.click(button("Next page"));
    await expectCurrent(6);
    await expect(button("Next page").getBoundingClientRect().left).toBe(
      nextLeft,
    );

    await userEvent.click(button("Page 12"));
    await expectCurrent(12);
    await expect(pages()).toBe("1 8 9 10 11 12");
    await expect(button("Next page")).toBeDisabled();

    // With `getHref`, each page is a real link that routes in JS.
    const router = pagination("Router");
    const page3 = router.getByRole("link", { name: "Page 3" });
    await expect(page3.tagName).toBe("A");
    await expect(page3).toHaveAttribute("href", "/reports?page=3");
    await expect(
      router.getByRole("link", { name: "Previous page" }),
    ).not.toHaveAttribute("href");
    await userEvent.click(page3);
    await waitFor(() =>
      expect(canvas.getByText("route: /reports?page=3")).toBeVisible(),
    );
    await expect(
      router.getByRole("link", { name: "Next page" }),
    ).toHaveAttribute("href", "/reports?page=4");

    // A modified click is the browser's: a new tab, not a page change. The
    // tab is canceled ahead of React, whose own cancellation is then counted.
    const page4 = router.getByRole("link", { name: "Page 4" });
    const modifiedClick = new MouseEvent("click", {
      bubbles: true,
      cancelable: true,
      metaKey: true,
    });
    const cancelByPagination = fn();
    page4.addEventListener(
      "click",
      (event) => {
        event.preventDefault();
        event.preventDefault = cancelByPagination;
      },
      { once: true },
    );
    page4.dispatchEvent(modifiedClick);
    await expect(modifiedClick.defaultPrevented).toBe(true);
    await expect(cancelByPagination).not.toHaveBeenCalled();
    await expect(canvas.getByText("route: /reports?page=3")).toBeVisible();

    // A page out of range is the nearest one.
    await expect(
      pagination("Shrunk list").getByRole("button", { name: "Page 3" }),
    ).toHaveAttribute("aria-current", "page");
    await expect(
      pagination("Empty list").getByRole("button", { name: "Page 1" }),
    ).toHaveAttribute("aria-current", "page");

    // Disabled, no link is left for the browser to follow.
    for (const link of pagination("Disabled").getAllByRole("link")) {
      await expect(link).toHaveAttribute("aria-disabled", "true");
      await expect(link).not.toHaveAttribute("href");
    }

    // The width each breakpoint is chosen from holds, less 16px margins.
    const width = (name: string) => {
      const controls = pagination(name).getAllByRole("button");
      return (
        controls.at(-1)!.getBoundingClientRect().right -
        controls[0]!.getBoundingClientRect().left
      );
    };
    await expect(width("Three digits")).toBeLessThanOrEqual(480 - 32);
    await expect(width("Five digits")).toBeLessThanOrEqual(768 - 32);

    await expect(
      pagination("Compact")
        .getByRole("button", { name: "Page 1" })
        .getBoundingClientRect().height,
    ).toBe(36);
  },
};
