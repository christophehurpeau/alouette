import type { ReactNode, RefObject } from "react";

/** What `ExpandableText` hands to the text of either platform. Internal. */
export interface ClampedParagraphProps {
  id: string;
  className?: string;
  children: ReactNode;
  numberOfLines: number;
  expanded: boolean;
  /** Whether the whole text takes more than `numberOfLines`, expanded or not. */
  onOverflowChange: (overflows: boolean) => void;
  /** Asks for the whole text: the keyboard reached a link past the cut. */
  onExpandRequest: () => void;
  /** Set by the press that collapses the text, and consumed on web. */
  collapsePressedRef: RefObject<boolean>;
}
