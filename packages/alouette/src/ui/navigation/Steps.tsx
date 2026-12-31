import {
  Children,
  type ReactElement,
  type ReactNode,
  isValidElement,
  useMemo,
} from "react";
import type { Accent } from "../../core/AlouetteConfig";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { tv } from "../../core/tv";
import { useControllableValue } from "../../core/useControllableValue";
import { Box } from "../containers/Box";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import type { StepProps } from "./Step";
import {
  StepContextProvider,
  type StepContextValue,
  type StepsOrientation,
} from "./StepsContext";
import { type StepStatus, stepsCollapse } from "./stepsState";

export type { StepsOrientation } from "./StepsContext";

// `summary` stands for the titles a horizontal sequence hides on a narrow
// screen (Step's `label`, collapsed at the same width).
const stepsVariants = tv({
  slots: {
    frame: "",
    list: "",
    summary: "items-center pt-xs",
    position: "text-sm text-muted text-center",
    title: "font-body-bold text-base text-center",
    description: "text-sm text-muted text-center",
  },
  variants: {
    orientation: {
      horizontal: { list: "flex-row" },
      vertical: { list: "flex-col" },
    },
    collapse: {
      sm: { summary: "sm:hidden" },
      md: { summary: "md:hidden" },
      lg: { summary: "lg:hidden" },
    },
    error: {
      true: { title: "text-accent" },
      false: { title: "text-sharp" },
    },
  },
});

function defaultPositionLabel(position: number, total: number): string {
  return `Step ${position} of ${total}`;
}

function defaultStatusLabel(status: StepStatus): string {
  return status;
}

interface StepSlotProps extends StepContextValue {
  children: ReactNode;
}

function StepSlot({
  index,
  total,
  currentIndex,
  accent,
  orientation,
  collapse,
  statusLabel,
  onSelect,
  children,
}: StepSlotProps): ReactNode {
  const context = useMemo(
    () => ({
      index,
      total,
      currentIndex,
      accent,
      orientation,
      collapse,
      statusLabel,
      onSelect,
    }),
    [
      index,
      total,
      currentIndex,
      accent,
      orientation,
      collapse,
      statusLabel,
      onSelect,
    ],
  );
  return <StepContextProvider value={context}>{children}</StepContextProvider>;
}

// A step is placed by comparing its `value` with the current one, so it is read
// off the child: an element without one cannot be a step.
function isStepElement(child: ReactNode): child is ReactElement<StepProps> {
  if (!isValidElement<Partial<StepProps>>(child)) return false;
  if (child.props.value === undefined) {
    throw new Error("Steps takes Step elements as its direct children.");
  }
  return true;
}

export interface StepsProps {
  /** Controlled current step. */
  value?: string;
  /** Initial current step for uncontrolled usage. */
  defaultValue?: string;
  /**
   * Makes the sequence navigable: every step becomes a button, except the
   * `disabled` ones. Without it, the steps only show the progress.
   */
  onValueChange?: (value: string) => void;
  /**
   * `horizontal` (the default) shows its markers alone on a narrow screen, with
   * the current step's title under them: below `sm` up to four steps, `md` up
   * to six, `lg` beyond. `vertical` keeps every title and description.
   */
  orientation?: StepsOrientation;
  accent?: Accent;
  "aria-label"?: string;
  /** Text above the current title on a narrow screen. Defaults to `Step 2 of 4`. */
  positionLabel?: (position: number, total: number) => string;
  /**
   * What a screen reader hears after a step's title. Defaults to the status
   * itself, in English.
   */
  statusLabel?: (status: StepStatus) => string;
  /** `Step`s, in order. */
  children: ReactNode;
  className?: string;
}

/**
 * Where the user is in a sequence: the steps before the current one are
 * completed, the ones after it upcoming.
 */
export function Steps({
  value: controlledValue,
  defaultValue,
  onValueChange,
  orientation = "horizontal",
  accent: accentProp,
  "aria-label": ariaLabel = "Progress",
  positionLabel = defaultPositionLabel,
  statusLabel = defaultStatusLabel,
  children,
  className,
}: StepsProps): ReactNode {
  const accent = useAccentOrInheritedOrBrand(accentProp);
  const [value, setValue] = useControllableValue({
    value: controlledValue,
    defaultValue,
    onValueChange,
  });
  // A conditional step leaves a false or a null among the children.
  const steps = Children.toArray(children).filter(isStepElement);
  const total = steps.length;
  const currentIndex = steps.findIndex((step) => step.props.value === value);
  const current = steps[currentIndex]?.props;
  const collapse = stepsCollapse(total);
  const error = current?.status === "error";
  const styles = stepsVariants({ orientation, collapse, error });

  return (
    <Box accent={accent} className={styles.frame({ className })}>
      <View role="list" aria-label={ariaLabel} className={styles.list()}>
        {steps.map((step, index) => (
          <StepSlot
            key={step.key}
            index={index}
            total={total}
            currentIndex={currentIndex}
            accent={accent}
            orientation={orientation}
            collapse={collapse}
            statusLabel={statusLabel}
            onSelect={onValueChange ? setValue : undefined}
          >
            {step}
          </StepSlot>
        ))}
      </View>
      {orientation === "horizontal" && current ? (
        <View className={styles.summary()}>
          <Text className={styles.position()}>
            {positionLabel(currentIndex + 1, total)}
          </Text>
          {/* The list already says both. */}
          <Text
            aria-hidden
            accent={error ? "danger" : undefined}
            className={styles.title()}
          >
            {current.title}
          </Text>
          {current.description ? (
            <Text aria-hidden className={styles.description()}>
              {current.description}
            </Text>
          ) : null}
        </View>
      ) : null}
    </Box>
  );
}
