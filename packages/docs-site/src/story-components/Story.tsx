/**
 * Stands in for the `Story` of the library (see rspress.config.ts). In
 * Storybook it draws its sections in light then in dark, on a screen of their
 * own; in a page they are drawn once, in the theme and on the ground of the
 * page.
 */
import {
  type Accent,
  type AccentOrNeutral,
  AccentScope,
  type AlouetteModeTheme,
  Box,
  ScopedTheme,
  View,
} from "alouette";
import type { ReactNode } from "react";
import { StoryTitle } from "./StoryTitle.tsx";

export const accentsWithoutNeutral: Accent[] = [
  "brand",
  "danger",
  "info",
  "success",
  "warning",
];

export const neutralAndAccents: AccentOrNeutral[] = [
  "neutral",
  ...accentsWithoutNeutral,
];

export interface StorySectionProps {
  title: ReactNode;
  children: ReactNode;
  level?: 1 | 2;
  modeTheme?: AlouetteModeTheme;
  accent?: AccentOrNeutral;
  withSurface?: boolean;
}

function StorySection({
  title,
  children,
  modeTheme,
  accent,
  withSurface = false,
}: StorySectionProps): ReactNode {
  const section = (
    <>
      <StoryTitle>{title}</StoryTitle>
      <View className="gap-m">{children}</View>
    </>
  );
  const content = withSurface ? (
    <Box className="surface">{section}</Box>
  ) : (
    <View>{section}</View>
  );

  if (modeTheme) {
    return (
      <ScopedTheme theme={modeTheme}>
        <View className="rounded-sm bg-screen p-m">{content}</View>
      </ScopedTheme>
    );
  }
  if (accent) return <AccentScope accent={accent}>{content}</AccentScope>;
  return content;
}

export interface StoryProps {
  documentation?: NonNullable<ReactNode>;
  children?: NonNullable<ReactNode>;
  noDarkMode?: boolean;
}

export function Story({ children }: StoryProps): ReactNode {
  return <View className="gap-l">{children}</View>;
}

Story.Section = StorySection;
Story.SubSection = StorySection;
