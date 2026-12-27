import { expect, fn, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CaretDoubleRightRegularIcon } from "alouette-icons/phosphor-icons/CaretDoubleRight";
import { FolderRegularIcon } from "alouette-icons/phosphor-icons/Folder";
import { HouseRegularIcon } from "alouette-icons/phosphor-icons/House";
import { type ReactNode, useState } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { DensityScope } from "../containers/DensityScope";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story, neutralAndAccents } from "../story-components/Story";
import { BreadcrumbItem } from "./BreadcrumbItem";
import { Breadcrumbs } from "./Breadcrumbs";

type ThisStory = StoryObj<typeof Breadcrumbs>;

export default {
  title: "alouette/Navigation/Breadcrumbs",
  component: Breadcrumbs,
  parameters: {
    componentSubtitle:
      "Trail of the path to the current page. Every BreadcrumbItem is a link to an ancestor except the last one, which Breadcrumbs marks as the current page.",
  },
  argTypes: {
    disabled: { control: "boolean" },
    accent: { control: "select", options: neutralAndAccents },
    "aria-label": {
      control: "text",
      table: { defaultValue: { summary: "Breadcrumb" } },
    },
  },
} satisfies Meta<typeof Breadcrumbs>;

export const BreadcrumbsPreviewStory: ThisStory = {
  name: "Breadcrumbs Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  render: (args) => (
    <Breadcrumbs {...args}>
      <BreadcrumbItem href="/" label="Home" icon={<HouseRegularIcon />} />
      <BreadcrumbItem href="/library" label="Library" />
      <BreadcrumbItem href="/library/reports" label="Business Reports" />
    </Breadcrumbs>
  ),
};

function AccentBreadcrumbs({ accent }: { accent: AccentOrNeutral }): ReactNode {
  return (
    <Story.SubSection withSurface title={accent}>
      <Breadcrumbs accent={accent} aria-label={`Accent ${accent}`}>
        <BreadcrumbItem href="/" label="Home" icon={<HouseRegularIcon />} />
        <BreadcrumbItem href="/library" label="Library" />
        <BreadcrumbItem href="/library/reports" label="Business Reports" />
      </Breadcrumbs>
    </Story.SubSection>
  );
}

function LongLabelsBreadcrumbs({
  "aria-label": ariaLabel,
}: {
  "aria-label": string;
}): ReactNode {
  return (
    <Breadcrumbs aria-label={ariaLabel}>
      <BreadcrumbItem href="/" label="France" />
      <BreadcrumbItem href="/department/51" label="Marne" />
      <BreadcrumbItem
        href="/epci/200040442"
        label="Communauté de communes Vitry, Champagne et Der"
      />
      <BreadcrumbItem label="Saint-Remy-en-Bouzemont-Saint-Genest-et-Isson" />
    </Breadcrumbs>
  );
}

interface ConditionalBreadcrumbsProps {
  "aria-label": string;
  folder?: string;
  report?: string;
}

/**
 * Crumbs rendered only when their part of the path exists: an absent one
 * leaves `undefined` (`folder`) or `false` (`report`) among the children.
 */
function ConditionalBreadcrumbs({
  "aria-label": ariaLabel,
  folder,
  report,
}: ConditionalBreadcrumbsProps): ReactNode {
  return (
    <Breadcrumbs aria-label={ariaLabel}>
      <BreadcrumbItem href="/" label="Home" />
      {folder ? (
        <BreadcrumbItem href={`/library/${folder}`} label={folder} />
      ) : undefined}
      <BreadcrumbItem href="/library" label="Library" />
      {report !== undefined && (
        <BreadcrumbItem href={`/library/${report}`} label={report} />
      )}
    </Breadcrumbs>
  );
}

export const BreadcrumbsVariantsStory: ThisStory = {
  name: "Breadcrumbs Variants",
  render: () => (
    <Story>
      <Story.Section title="Trail lengths">
        <Breadcrumbs aria-label="Single">
          <BreadcrumbItem href="/" label="Home" icon={<HouseRegularIcon />} />
        </Breadcrumbs>
        <Breadcrumbs aria-label="Two">
          <BreadcrumbItem href="/" label="Home" icon={<HouseRegularIcon />} />
          <BreadcrumbItem href="/library" label="Library" />
        </Breadcrumbs>
        <Breadcrumbs aria-label="Deep">
          <BreadcrumbItem href="/" label="Home" icon={<HouseRegularIcon />} />
          <BreadcrumbItem href="/library" label="Library" />
          <BreadcrumbItem href="/library/reports" label="Reports" />
          <BreadcrumbItem href="/library/reports/2026" label="2026" />
          <BreadcrumbItem
            href="/library/reports/2026/q3"
            label="Third quarter"
          />
        </Breadcrumbs>
      </Story.Section>

      <Story.Section title="Icons">
        <Breadcrumbs aria-label="Icons">
          <BreadcrumbItem href="/" label="Home" icon={<HouseRegularIcon />} />
          <BreadcrumbItem
            href="/library"
            label="Library"
            icon={<FolderRegularIcon />}
          />
          <BreadcrumbItem
            href="/library/reports"
            label="Reports"
            icon={<FolderRegularIcon />}
          />
        </Breadcrumbs>
      </Story.Section>

      <Story.Section title="Separator">
        <Breadcrumbs
          aria-label="Custom separator"
          separator={<CaretDoubleRightRegularIcon />}
        >
          <BreadcrumbItem href="/" label="Home" icon={<HouseRegularIcon />} />
          <BreadcrumbItem href="/library" label="Library" />
          <BreadcrumbItem href="/library/reports" label="Reports" />
        </Breadcrumbs>
      </Story.Section>

      <Story.Section title="Disabled">
        <Breadcrumbs disabled aria-label="Whole trail disabled">
          <BreadcrumbItem href="/" label="Home" icon={<HouseRegularIcon />} />
          <BreadcrumbItem href="/library" label="Library" />
          <BreadcrumbItem href="/library/reports" label="Reports" />
        </Breadcrumbs>
        <Breadcrumbs aria-label="One crumb disabled">
          <BreadcrumbItem href="/" label="Home" icon={<HouseRegularIcon />} />
          <BreadcrumbItem disabled href="/library" label="Library" />
          <BreadcrumbItem href="/library/reports" label="Reports" />
        </Breadcrumbs>
      </Story.Section>

      <Story.Section title="Wrapping">
        <View className="w-[320px]">
          <Breadcrumbs aria-label="Wrapping">
            <BreadcrumbItem href="/" label="Home" icon={<HouseRegularIcon />} />
            <BreadcrumbItem href="/library" label="Library" />
            <BreadcrumbItem href="/library/reports" label="Business Reports" />
            <BreadcrumbItem
              href="/library/reports/2026"
              label="Fiscal year 2026"
            />
          </Breadcrumbs>
        </View>
      </Story.Section>

      <Story.Section title="Long labels">
        <View className="w-[320px]">
          <LongLabelsBreadcrumbs aria-label="Long labels" />
        </View>
      </Story.Section>

      <Story.Section title="Conditional crumbs">
        <Text className="text-sm text-muted">
          An absent crumb leaves no gap: the trail ends on the last one
          rendered.
        </Text>
        <ConditionalBreadcrumbs aria-label="Without the last crumb" />
        <ConditionalBreadcrumbs
          aria-label="With every crumb"
          folder="Archive"
          report="Q3"
        />
      </Story.Section>

      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <Breadcrumbs aria-label="Compact">
            <BreadcrumbItem href="/" label="Home" icon={<HouseRegularIcon />} />
            <BreadcrumbItem href="/library" label="Library" />
            <BreadcrumbItem href="/library/reports" label="Reports" />
          </Breadcrumbs>
        </DensityScope>
      </Story.Section>

      <Story.Section title="Accents">
        {neutralAndAccents.map((accent) => (
          <AccentBreadcrumbs key={accent} accent={accent} />
        ))}
      </Story.Section>
    </Story>
  ),
};

function BreadcrumbsRouterDemo(): ReactNode {
  const [route, setRoute] = useState("/library/reports");

  return (
    <View className="gap-m items-start">
      <Breadcrumbs aria-label="Router" onNavigate={setRoute}>
        <BreadcrumbItem href="/" label="Home" icon={<HouseRegularIcon />} />
        <BreadcrumbItem href="/library" label="Library" />
        <BreadcrumbItem
          href="/library/reports"
          label="Reports"
          onPress={(event) => {
            event.preventDefault();
            setRoute("/library/reports?from=item");
          }}
        />
        <BreadcrumbItem href="/library/reports/2026" label="2026" />
      </Breadcrumbs>
      <Text>{`route: ${route}`}</Text>
    </View>
  );
}

export const BreadcrumbsTestsStory: ThisStory = {
  name: "Breadcrumbs Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Trail">
        <Breadcrumbs aria-label="Trail" onNavigate={fn()}>
          <BreadcrumbItem href="/" label="Home" icon={<HouseRegularIcon />} />
          <BreadcrumbItem disabled href="/library" label="Library" />
          <BreadcrumbItem href="/library/reports" label="Reports" />
        </Breadcrumbs>
      </Story.Section>
      <Story.Section title="Routing">
        <BreadcrumbsRouterDemo />
      </Story.Section>
      <Story.Section title="Long labels">
        <View className="w-[320px]">
          <LongLabelsBreadcrumbs aria-label="Long trail" />
        </View>
      </Story.Section>
      <Story.Section title="Conditional crumbs">
        <ConditionalBreadcrumbs aria-label="Absent last crumb" />
        <ConditionalBreadcrumbs aria-label="Absent middle crumb" report="Q3" />
      </Story.Section>
      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <Breadcrumbs aria-label="Compact trail">
            <BreadcrumbItem href="/" label="Home" icon={<HouseRegularIcon />} />
            <BreadcrumbItem href="/library" label="Library" />
            <BreadcrumbItem href="/library/reports" label="Reports" />
          </Breadcrumbs>
        </DensityScope>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // The WAI-ARIA breadcrumb: a list inside the landmark, one item a crumb.
    // An absent crumb is no item at all, and the last one rendered is the
    // current page — no separator after it, no link.
    const absentLast = canvas.getByRole("navigation", {
      name: "Absent last crumb",
    });
    const absentLastCanvas = within(absentLast);
    await expect(
      within(absentLastCanvas.getByRole("list")).getAllByRole("listitem"),
    ).toHaveLength(2);
    await expect(absentLastCanvas.getByText("Library")).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(
      absentLastCanvas.queryByRole("link", { name: "Library" }),
    ).toBeNull();
    await expect(absentLast.querySelectorAll("svg")).toHaveLength(1);

    const absentMiddle = canvas.getByRole("navigation", {
      name: "Absent middle crumb",
    });
    const absentMiddleCanvas = within(absentMiddle);
    const middleItems = absentMiddleCanvas.getAllByRole("listitem");
    await expect(middleItems).toHaveLength(3);
    for (const item of middleItems) {
      await expect(item.textContent).not.toBe("");
    }
    await expect(absentMiddle.querySelectorAll("svg")).toHaveLength(2);
    await expect(absentMiddleCanvas.getByText("Q3")).toHaveAttribute(
      "aria-current",
      "page",
    );

    // Each crumb is a control: its tap target follows the density.
    const compact = within(
      canvas.getByRole("navigation", { name: "Compact trail" }),
    );
    for (const name of ["Home", "Library"]) {
      await expect(
        compact.getByRole("link", { name }).getBoundingClientRect().height,
      ).toBe(36);
    }

    const longTrailElement = canvas.getByRole("navigation", {
      name: "Long trail",
    });
    const longTrail = within(longTrailElement);
    const trailRight = longTrailElement.getBoundingClientRect().right;
    const separatorGap = (crumb: HTMLElement, label: string): number => {
      const separator = crumb.nextElementSibling;
      if (separator?.tagName.toLowerCase() !== "svg") {
        throw new Error(`no separator after "${label}"`);
      }
      return (
        separator.getBoundingClientRect().left -
        within(crumb).getByText(label).getBoundingClientRect().right
      );
    };
    const shortLabel = "France";
    const longLabel = "Communauté de communes Vitry, Champagne et Der";
    const shortCrumb = longTrail.getByRole("link", { name: shortLabel });
    const longCrumb = longTrail.getByRole("link", { name: longLabel });
    const lineHeight = within(shortCrumb)
      .getByText(shortLabel)
      .getBoundingClientRect().height;

    // An ancestor longer than the trail is cut to one line, inside the trail,
    // and its separator follows the ellipsis as closely as a short label.
    await expect(
      within(longCrumb).getByText(longLabel).getBoundingClientRect().height,
    ).toBeCloseTo(lineHeight, 0);
    await expect(longCrumb.getBoundingClientRect().right).toBeLessThanOrEqual(
      trailRight,
    );
    await expect(
      Math.abs(
        separatorGap(longCrumb, longLabel) -
          separatorGap(shortCrumb, shortLabel),
      ),
    ).toBeLessThanOrEqual(1);

    // The current page wraps inside the trail.
    const pageRect = longTrail
      .getByText("Saint-Remy-en-Bouzemont-Saint-Genest-et-Isson")
      .getBoundingClientRect();
    await expect(pageRect.height).toBeGreaterThan(lineHeight);
    await expect(pageRect.right).toBeLessThanOrEqual(trailRight);

    const trail = canvas.getByRole("navigation", { name: "Trail" });
    const trailCanvas = within(trail);
    const home = trailCanvas.getByRole("link", { name: "Home" });
    const library = trailCanvas.getByRole("link", { name: "Library" });

    await expect(home.tagName).toBe("A");
    await expect(home).toHaveAttribute("href", "/");
    // A disabled crumb drops its href so the browser cannot follow it.
    await expect(library).toHaveAttribute("aria-disabled", "true");
    await expect(library).not.toHaveAttribute("href");

    // The last crumb is the page being viewed: plain text, not a link.
    await expect(trailCanvas.queryByRole("link", { name: "Reports" })).toBe(
      null,
    );
    await expect(trailCanvas.getByText("Reports")).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(home).not.toHaveAttribute("aria-current");

    for (const crumb of [home, library]) {
      const crumbRect = crumb.getBoundingClientRect();
      await expect(crumbRect.height).toBeGreaterThanOrEqual(44);
      // The label is centered in the tap target, not pinned to its top.
      const labelRect = within(crumb)
        .getByText(crumb.getAttribute("aria-label") ?? "")
        .getBoundingClientRect();
      await expect(
        Math.abs(
          labelRect.top +
            labelRect.height / 2 -
            (crumbRect.top + crumbRect.height / 2),
        ),
      ).toBeLessThanOrEqual(1);
    }

    const router = within(canvas.getByRole("navigation", { name: "Router" }));

    // onNavigate cancels the anchor's own navigation and routes in JS.
    router.getByRole("link", { name: "Library" }).click();
    await waitFor(() =>
      expect(canvas.getByText("route: /library")).toBeTruthy(),
    );

    // An item's own onPress wins over the trail's onNavigate.
    router.getByRole("link", { name: "Reports" }).click();
    await waitFor(() =>
      expect(
        canvas.getByText("route: /library/reports?from=item"),
      ).toBeTruthy(),
    );
  },
};
