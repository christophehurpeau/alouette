import type { ReactNode } from "react";
import type {
  DescriptionElementProps,
  DescriptionPairElementProps,
  DescriptionTermElementProps,
} from "./descriptionElements";

// react-native-web has no role rendering these elements, and the `term` and
// `definition` roles alone do not tie a value to its label: `<dl>` does.

export function DescriptionListElement(
  props: DescriptionElementProps,
): ReactNode {
  return <dl {...props} />;
}

export function DescriptionPairElement({
  textOnly,
  ...props
}: DescriptionPairElementProps): ReactNode {
  return <div {...props} />;
}

export function DescriptionTermElement({
  width,
  ...props
}: DescriptionTermElementProps): ReactNode {
  return <dt style={{ flexBasis: width }} {...props} />;
}

export function DescriptionValueElement(
  props: DescriptionElementProps,
): ReactNode {
  return <dd {...props} />;
}
