import type { ComponentRef, ReactNode, Ref } from "react";
import { View as RNView, type ViewProps as RNViewProps } from "react-native";
import type { VariantProps } from "tailwind-variants";
import { tv } from "../../core/tv";
import { useIsInMenu } from "../actions/MenuContext";

const separatorVariants = tv({
  variants: {
    inMenu: {
      true: "border-border-muted",
      false: "border-border-sharp",
    },
    vertical: {
      true: "self-stretch border-r w-px",
      false: "self-stretch border-b h-px",
    },
  },
  defaultVariants: {
    inMenu: false,
    vertical: false,
  },
});

type SeparatorVariantProps = Pick<
  VariantProps<typeof separatorVariants>,
  "vertical"
>;

export interface SeparatorProps extends RNViewProps, SeparatorVariantProps {
  /** A vertical line, between contents of a row. */
  vertical?: SeparatorVariantProps["vertical"];
  ref?: Ref<ComponentRef<typeof RNView>>;
}

/**
 * A line between two contents. Between the items of a `Menu` or a
 * `ContextMenu` it takes the muted border color on its own.
 */
export function Separator({
  className,
  vertical,
  ...props
}: SeparatorProps): ReactNode {
  const inMenu = useIsInMenu();
  return (
    <RNView
      role="separator"
      aria-orientation={vertical ? "vertical" : "horizontal"}
      className={separatorVariants({ inMenu, vertical, className })}
      {...props}
    />
  );
}
