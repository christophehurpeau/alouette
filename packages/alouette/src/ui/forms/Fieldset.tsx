import { type ReactNode, useId } from "react";
import { tv } from "../../core/tv";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";

// The fields keep the `gap-l` of the form around them. The frame's own bottom
// padding comes on top of that gap, so whatever follows the group stands
// further from it than its fields stand from each other.
const fieldsetVariants = tv({
  slots: {
    frame: "gap-m pb-m",
    header: "gap-xxs",
    legend: "font-body-bold text-lg",
    description: "text-muted text-sm",
    fields: "gap-l",
  },
});

export interface FieldsetProps {
  /** Names the group, on screen and for assistive tech. */
  legend: string;
  /** Muted helper text under the legend, read with it as the group is entered. */
  description?: ReactNode;
  /** On the group, merged over its `pb-m`. */
  className?: string;
  /** The fields, stacked. */
  children: ReactNode;
}

/**
 * A named group of related fields inside a form. It draws no frame: the legend
 * and the space around the group set it apart. The legend is the group's name,
 * not a heading, so a screen reader reads it once, on entering the group, and
 * each field keeps its own label.
 */
export function Fieldset({
  legend,
  description,
  className,
  children,
}: FieldsetProps): ReactNode {
  const legendId = useId();
  const descriptionId = useId();
  const styles = fieldsetVariants();

  return (
    <View
      role="group"
      aria-labelledby={legendId}
      aria-describedby={description ? descriptionId : undefined}
      className={styles.frame({ className })}
    >
      <View className={styles.header()}>
        <Text nativeID={legendId} className={styles.legend()}>
          {legend}
        </Text>
        {description ? (
          <Text nativeID={descriptionId} className={styles.description()}>
            {description}
          </Text>
        ) : null}
      </View>
      <View className={styles.fields()}>{children}</View>
    </View>
  );
}
