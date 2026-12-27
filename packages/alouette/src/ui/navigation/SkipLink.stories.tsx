import { expect, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { BirdRegularIcon } from "alouette-icons/phosphor-icons/Bird";
import type { ReactNode } from "react";
import type { Accent } from "../../core/AlouetteConfig";
import { Button } from "../actions/Button";
import { AccentScope } from "../containers/AccentScope";
import { InputText } from "../inputs/InputText";
import { AppHeader } from "../layout/AppHeader";
import { AppHeaderBrand } from "../layout/AppHeaderBrand";
import { AppLayout } from "../layout/AppLayout";
import { AppSidebar } from "../layout/AppSidebar";
import { AppSidebarLayout } from "../layout/AppSidebarLayout";
import { BrandLogo } from "../layout/BrandLogo";
import { GradientBackground } from "../layout/GradientBackground";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { HeaderNav } from "./HeaderNav";
import { HeaderNavItem } from "./HeaderNavItem";
import { SidebarNav } from "./SidebarNav";
import { SidebarNavItem } from "./SidebarNavItem";
import { SkipLink, type SkipLinkProps } from "./SkipLink";

type ThisStory = StoryObj<typeof SkipLink>;

export default {
  title: "alouette/Navigation/SkipLink",
  component: SkipLink,
  parameters: {
    componentSubtitle:
      "The first Tab stop of a web page, invisible until the keyboard reaches it, that moves the focus past the header and the navigation.",
    docs: {
      description: {
        component: `### Usage
~~~tsx
<AppLayout skipLink={<SkipLink />} header={<AppHeader … />}>
  {screen}
</AppLayout>

// Several
<AppLayout
  skipLink={
    <>
      <SkipLink />
      <SkipLink href="#search" label="Skip to search" />
    </>
  }
>

// A layout of its own: first in the page, and the id on the main region
<>
  <SkipLink />
  <Header />
  <View id="main" role="main">{screen}</View>
</>
~~~

- \`AppLayout\`, \`AppShellMain\` and \`AppSidebarLayout\` give their \`main\` landmark the id \`main\`, the default target
- The press moves the focus itself, so the next Tab goes to the first control of the target, and never touches the URL: a hash would go through the app's router and add a step to the history
- A region is made focusable for as long as it holds that focus, without a ring; a control targeted directly (a search field) takes it as usual
- A sticky header covers what is scrolled to the top: give the scroll container a \`scroll-pt-*\` of the header's height, or the target a \`scroll-mt-*\`
- Several links show one at a time, each as the focus reaches it
- Web only: native has no Tab order to bypass, and renders nothing`,
      },
    },
  },
} satisfies Meta<typeof SkipLink>;

interface DemoHeaderProps {
  className?: string;
  variant?: "bar" | "transparent";
}

function DemoHeader({ className, variant }: DemoHeaderProps): ReactNode {
  return (
    <AppHeader
      className={className}
      variant={variant}
      contentWidth="full"
      brand={
        <AppHeaderBrand
          href="/"
          title="Alouette"
          brandLogo={<BrandLogo icon={<BirdRegularIcon />} accent="neutral" />}
        />
      }
    >
      <HeaderNav aria-label="Main" defaultValue="/home">
        <HeaderNavItem href="/home" label="Home" />
        <HeaderNavItem href="/sightings" label="Sightings" />
      </HeaderNav>
    </AppHeader>
  );
}

interface DemoScreenProps {
  rows: number;
}

function DemoScreen({ rows }: DemoScreenProps): ReactNode {
  return (
    <View className="gap-m p-m">
      <Text role="heading" aria-level={1} className="font-heading-bold text-xl">
        Sightings
      </Text>
      <View className="flex-row">
        <Button text="Add a sighting" />
      </View>
      {Array.from({ length: rows }, (_, index) => (
        <Text key={index}>{`Sighting ${index + 1}`}</Text>
      ))}
    </View>
  );
}

interface DemoFrameProps {
  className?: string;
  children: ReactNode;
}

// The link is fixed to the viewport: containing the layout makes the frame
// stand for one, so each section shows its own link.
function DemoFrame({ className, children }: DemoFrameProps): ReactNode {
  return (
    <View className={`h-[260px] web:[contain:layout] ${className ?? ""}`}>
      {children}
    </View>
  );
}

type DemoPageProps = Pick<SkipLinkProps, "forceStyle" | "label">;

function DemoPage(props: DemoPageProps): ReactNode {
  return (
    <AppLayout skipLink={<SkipLink {...props} />} header={<DemoHeader />}>
      <DemoScreen rows={0} />
    </AppLayout>
  );
}

function AccentedPage({ accent }: { accent: Accent }): ReactNode {
  return (
    <AccentScope accent={accent}>
      <SkipLink forceStyle="focus" />
      <GradientBackground>
        <DemoHeader variant="transparent" />
      </GradientBackground>
    </AccentScope>
  );
}

export const PreviewSkipLinkStory: ThisStory = {
  name: "SkipLink Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { label: "Skip to main content" },
  render: (args) => (
    <DemoFrame>
      <AppLayout skipLink={<SkipLink {...args} />} header={<DemoHeader />}>
        <View className="p-m">
          <Text>Press Tab from the top of the page to show the link.</Text>
        </View>
      </AppLayout>
    </DemoFrame>
  ),
};

export const VariantsSkipLinkStory: ThisStory = {
  name: "SkipLink Variants",
  render: () => (
    <Story>
      <Story.Section title="At rest">
        <DemoFrame>
          <DemoPage />
        </DemoFrame>
      </Story.Section>

      <Story.Section title="Focused">
        <DemoFrame>
          <DemoPage forceStyle="focus" />
        </DemoFrame>
      </Story.Section>

      <Story.Section title="Hovered">
        <DemoFrame>
          <DemoPage forceStyle="hover" />
        </DemoFrame>
      </Story.Section>

      <Story.Section title="Pressed">
        <DemoFrame>
          <DemoPage forceStyle="press" />
        </DemoFrame>
      </Story.Section>

      <Story.Section title="Long label in a narrow page">
        <DemoFrame className="w-[320px]">
          <DemoPage
            forceStyle="focus"
            label="Aller directement au contenu principal de la page"
          />
        </DemoFrame>
      </Story.Section>

      <Story.Section title="Over a sidebar">
        <DemoFrame>
          <AppSidebarLayout
            skipLink={<SkipLink forceStyle="focus" />}
            header={<DemoHeader />}
            sidebar={
              <AppSidebar brand={<AppHeaderBrand href="/" title="Alouette" />}>
                <SidebarNav aria-label="Sections" defaultValue="/sightings">
                  <SidebarNavItem href="/home" label="Home" />
                  <SidebarNavItem href="/sightings" label="Sightings" />
                </SidebarNav>
              </AppSidebar>
            }
          >
            <DemoScreen rows={0} />
          </AppSidebarLayout>
        </DemoFrame>
      </Story.Section>

      <Story.Section title="Over an accented page">
        <DemoFrame className="h-[120px]">
          <AccentedPage accent="brand" />
        </DemoFrame>
        <DemoFrame className="h-[120px]">
          <AccentedPage accent="danger" />
        </DemoFrame>
      </Story.Section>
    </Story>
  ),
};

function elementAtCenter(element: HTMLElement): Element | null {
  const box = element.getBoundingClientRect();
  return document.elementFromPoint(
    box.left + box.width / 2,
    box.top + box.height / 2,
  );
}

export const TestsSkipLinkStory: ThisStory = {
  name: "SkipLink Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <View className="h-screen">
      <AppLayout
        aria-label="Page"
        // Clears the header it makes sticky, on two lines at most.
        className="scroll-pt-[120px]"
        skipLink={
          <>
            <SkipLink />
            <SkipLink href="#search" label="Skip to search" />
          </>
        }
        header={<DemoHeader className="web:sticky web:top-0 z-10" />}
      >
        <DemoScreen rows={60} />
        <View className="p-m">
          <InputText id="search" aria-label="Search" />
        </View>
      </AppLayout>
    </View>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const skipLink = canvas.getByRole("link", { name: "Skip to main content" });
    const main = canvas.getByRole("main");
    const url = globalThis.location.href;

    await step("is hidden, and catches no pointer, at rest", async () => {
      await expect(getComputedStyle(skipLink).clipPath).toBe("inset(50%)");
      await expect(skipLink).not.toContainElement(
        elementAtCenter(skipLink) as HTMLElement | null,
      );
    });

    await step("is the first Tab stop, shown above the header", async () => {
      await userEvent.tab();
      await expect(skipLink).toHaveFocus();
      await expect(getComputedStyle(skipLink).clipPath).toBe("none");
      const box = skipLink.getBoundingClientRect();
      const headerBox = canvas.getByRole("banner").getBoundingClientRect();
      await expect(box.height).toBeGreaterThanOrEqual(44);
      await expect(box.top).toBeLessThan(headerBox.bottom);
      await expect(skipLink).toContainElement(
        elementAtCenter(skipLink) as HTMLElement | null,
      );
    });

    await step("moves the focus to the main region on Enter", async () => {
      const page = canvas.getByLabelText("Page");
      page.scrollTop = 800;
      await waitFor(() => expect(page.scrollTop).toBe(800));

      await userEvent.keyboard("{Enter}");
      await expect(main).toHaveFocus();
      await expect(getComputedStyle(main).outlineStyle).toBe("none");
      await expect(getComputedStyle(skipLink).clipPath).toBe("inset(50%)");
      await expect(globalThis.location.href).toBe(url);
      // Below the header, which stays over the top of the scroll.
      const headerBox = canvas.getByRole("banner").getBoundingClientRect();
      await expect(main.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        headerBox.bottom - 1,
      );
    });

    await step("goes on from the main region", async () => {
      await userEvent.tab();
      await expect(
        canvas.getByRole("button", { name: "Add a sighting" }),
      ).toHaveFocus();
      // A lasting tabindex would let a click in the region take the focus.
      await expect(main).not.toHaveAttribute("tabindex");
      await expect(main.style.outline).toBe("");
    });

    await step("moves straight to a control", async () => {
      const search = canvas.getByLabelText("Search");
      const searchLink = canvas.getByRole("link", { name: "Skip to search" });
      searchLink.focus();
      await userEvent.keyboard("{Enter}");
      await expect(search).toHaveFocus();
      await expect(search).not.toHaveAttribute("tabindex", "-1");
    });
  },
};
