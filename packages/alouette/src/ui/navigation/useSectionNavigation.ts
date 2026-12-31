import { useMemo } from "react";
import type { GestureResponderEvent } from "react-native";

export interface SectionNavigationParams {
  scrollOffset: number;
  onCurrentChange: (id: string) => void;
  onNavigate: ((id: string) => void) | undefined;
}

export interface SectionPress {
  id: string;
  href: string;
  event: GestureResponderEvent;
  onPress: ((event: GestureResponderEvent) => void) | undefined;
}

export interface SectionNavigation {
  /** Declares a section to follow, until the returned function is called. */
  addSection: (id: string) => () => void;
  /** Returns whether the press left for the section. */
  pressSection: (press: SectionPress) => boolean;
}

function removeSection(): void {}

function addSection(): () => void {
  return removeSection;
}

/**
 * Native has neither a hash nor an element to look up by id: the app scrolls,
 * from `onNavigate`, and says which section is current.
 */
export function useSectionNavigation({
  onCurrentChange,
  onNavigate,
}: SectionNavigationParams): SectionNavigation {
  return useMemo(
    () => ({
      addSection,
      pressSection: ({ id, event, onPress }) => {
        onPress?.(event);
        onCurrentChange(id);
        onNavigate?.(id);
        return true;
      },
    }),
    [onCurrentChange, onNavigate],
  );
}
