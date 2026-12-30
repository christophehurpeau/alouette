import type { ReactNode } from "react";
import { View } from "../primitives/View";

export interface DescriptionElementProps {
  className: string;
  children: ReactNode;
}

export interface DescriptionPairElementProps extends DescriptionElementProps {
  /**
   * The value is text only, so native reads the pair as one element. A value
   * holding a control is left apart: grouping would put it out of reach.
   */
  textOnly: boolean;
}

export interface DescriptionTermElementProps extends DescriptionElementProps {
  /** Width (px) of the label column, which a narrower row wraps at. */
  width: number | undefined;
}

export function DescriptionListElement(
  props: DescriptionElementProps,
): ReactNode {
  return <View {...props} />;
}

export function DescriptionPairElement({
  textOnly,
  ...props
}: DescriptionPairElementProps): ReactNode {
  return <View accessible={textOnly} {...props} />;
}

export function DescriptionTermElement({
  width,
  ...props
}: DescriptionTermElementProps): ReactNode {
  return <View style={{ flexBasis: width }} {...props} />;
}

export function DescriptionValueElement(
  props: DescriptionElementProps,
): ReactNode {
  return <View {...props} />;
}
