import { CheckFatFillIcon } from "alouette-icons/phosphor-icons/CheckFat";
import type { ReactNode } from "react";
import { Platform } from "react-native";
import { tv } from "../../core/tv";
import { AccentScope } from "../containers/AccentScope";
import { InteractiveBox, type InteractiveBoxProps } from "../containers/Box";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { View, type ViewProps } from "../primitives/View";
import { useStepContext } from "./StepsContext";
import { type StepStatusOverride, resolveStepState } from "./stepsState";

// The connector is a lowered track the accent fills, and a step still ahead is
// a marker of that same track. A completed one is a checked box
// (CheckboxIndicator): the accent as a foreground, its mark cut out of it in the
// accent's ground. A step the user can press is raised out of the track, under
// an underlined title.
//
// markerSlot — the marker is the visible chip of the pressable: it takes the
// hover, the press and the focus ring from the `group`, so nothing is painted
// over the connectors on its sides. In a column it is centered on the title's
// first line, as a Bullet's icon: one `text-base` line tall, overflowed evenly.
// connector — from the edge of a marker to the next one's: half of a column on
// each side in a row (20px is half of a chip and a 4px gap), and in a column
// the bottom of the marker (`control-sm`) to the end of the step.
const stepVariants = tv({
  slots: {
    item: "relative",
    frame: "",
    markerSlot: "items-center justify-center shrink-0",
    marker:
      "flex-center size-control-chip rounded-full transition-[background-color,border-color] duration-fast ease-standard",
    glyph: "",
    number: "select-none font-body-bold text-sm",
    label: "",
    title: "",
    description: "text-sm text-muted",
    connector: "absolute",
    track: "rounded-full overflow-hidden bg-lowered shadow-lowered",
    fill: "bg-accent ease-standard duration-fade",
  },
  variants: {
    orientation: {
      horizontal: {
        item: "flex-1 min-w-0",
        frame: "items-center min-h-control-md",
        markerSlot: "h-control-md",
        label: "w-full px-xxs native:hidden",
        title: "text-sm text-center",
        description: "text-center",
        connector:
          "top-0 h-control-md left-1/2 w-full justify-center px-[20px]",
        track: "h-[4px]",
        fill: "h-full transition-[width]",
      },
      vertical: {
        item: "items-start",
        frame:
          "flex-row items-start gap-sm max-w-full min-h-control-md pt-control-inset",
        markerSlot: "h-[1.4rem] w-control-chip",
        label: "shrink min-w-0",
        title: "text-base",
        connector: "left-0 w-control-chip top-control-sm bottom-0 items-center",
        track: "flex-1 w-[4px]",
        fill: "w-full transition-[height]",
      },
    },
    // The labels leave the row for the summary Steps draws under it. They stay
    // the steps' names: on web they are hidden from sight only, on native the
    // `aria-label` of the step holds them.
    collapse: { sm: {}, md: {}, lg: {} },
    last: { true: {}, false: {} },
    passed: { true: {}, false: {} },
    status: {
      completed: { title: "text-sharp" },
      current: {},
      error: { title: "text-accent" },
      upcoming: { title: "text-muted" },
    },
    current: {
      true: {
        marker: "border-2 border-accent bg-surface",
        glyph: "text-accent",
        title: "font-body-bold",
      },
      false: {},
    },
    pressable: {
      true: { frame: "group", marker: "group-focus-visible:focus-ring" },
      false: {},
    },
  },
  compoundVariants: [
    {
      orientation: "horizontal",
      collapse: "sm",
      class: { label: "native:sm:flex web:max-sm:sr-only" },
    },
    {
      orientation: "horizontal",
      collapse: "md",
      class: { label: "native:md:flex web:max-md:sr-only" },
    },
    {
      orientation: "horizontal",
      collapse: "lg",
      // On a phone the markers nearly touch: what is left of a connector
      // between them is a speck.
      class: {
        label: "native:lg:flex web:max-lg:sr-only",
        connector: "hidden sm:flex",
      },
    },
    { orientation: "vertical", last: false, class: { item: "pb-m" } },
    { orientation: "horizontal", passed: true, class: { fill: "w-full" } },
    { orientation: "horizontal", passed: false, class: { fill: "w-0" } },
    { orientation: "vertical", passed: true, class: { fill: "h-full" } },
    { orientation: "vertical", passed: false, class: { fill: "h-0" } },
    { status: "current", current: true, class: { title: "text-sharp" } },
    {
      status: ["completed", "error"],
      current: false,
      pressable: false,
      class: { marker: "bg-accent", glyph: "text-surface" },
    },
    {
      status: "upcoming",
      pressable: false,
      class: { marker: "bg-lowered shadow-lowered", glyph: "text-muted" },
    },
    {
      status: ["completed", "error"],
      current: false,
      pressable: true,
      class: {
        marker:
          "bg-interactive-pressable shadow-s group-hover:bg-interactive-hover group-active:bg-interactive-active group-active:shadow-lowered group-active:translate-y-px",
        glyph: "text-surface",
      },
    },
    {
      status: "upcoming",
      pressable: true,
      class: {
        marker:
          "bg-interactive-tonal-pressable shadow-s group-hover:bg-interactive-tonal-hover group-active:bg-interactive-tonal-active group-active:shadow-lowered group-active:translate-y-px",
        glyph: "text-on-tonal",
      },
    },
    {
      current: false,
      pressable: true,
      class: {
        title:
          "underline text-interactive-pressable group-hover:text-interactive-hover group-active:text-interactive-active transition-[color] duration-fast ease-standard",
      },
    },
  ],
});

// react-native's types have no `aria-current`: react-native-web forwards it,
// native ignores it.
interface CurrentStepProps {
  "aria-current"?: "step";
}

function StepItem(props: CurrentStepProps & ViewProps): ReactNode {
  return <View role="listitem" {...props} />;
}

function StepButton(props: CurrentStepProps & InteractiveBoxProps): ReactNode {
  return (
    <InteractiveBox
      role="button"
      withPressEffect={false}
      // The marker draws the ring.
      withFocusVisibleOutline={false}
      {...props}
    />
  );
}

export interface StepProps {
  /** Identity of the step, matched against the `value` of `Steps`. */
  value: string;
  title: string;
  description?: string;
  /** Replaces the number in the marker, until the step is completed. */
  icon?: SVGIconElement;
  /**
   * Overrides what the position says: `error` for a step that failed its
   * validation, `completed` for one already done ahead of the current step (the
   * user went back), or for the last one once everything is done.
   */
  status?: StepStatusOverride;
  /**
   * In a navigable `Steps`, a step the user cannot go to: it stays plain
   * content. The current step ignores it, so that the button just pressed
   * keeps the focus.
   */
  disabled?: boolean;
}

/** One step of a `Steps` sequence. */
export function Step({
  value,
  title,
  description,
  icon,
  status: override,
  disabled = false,
}: StepProps): ReactNode {
  const {
    index,
    total,
    currentIndex,
    accent,
    orientation,
    collapse,
    statusLabel,
    onSelect,
  } = useStepContext();
  const { current, status, passed } = resolveStepState({
    index,
    currentIndex,
    override,
  });
  const last = index === total - 1;
  const pressable = onSelect !== undefined && (current || !disabled);
  const styles = stepVariants({
    orientation,
    collapse,
    last,
    passed,
    status,
    current,
    pressable,
  });

  // On web `aria-current` already says which step is the current one.
  const spokenStatuses = [
    ...(status === "current" ? [] : [statusLabel(status)]),
    ...(current && Platform.OS !== "web" ? [statusLabel("current")] : []),
  ];
  const name = [title, ...spokenStatuses, description]
    .filter(Boolean)
    .join(", ");
  const ariaCurrent = current ? "step" : undefined;

  const renderMark = (): ReactNode => {
    if (status === "completed") {
      return (
        <Icon
          icon={<CheckFatFillIcon />}
          size={16}
          className={styles.glyph()}
        />
      );
    }
    if (status === "error") {
      return (
        <Text className={styles.number({ class: styles.glyph() })}>!</Text>
      );
    }
    if (icon) {
      return <Icon icon={icon} size={18} className={styles.glyph()} />;
    }
    return (
      <Text className={styles.number({ class: styles.glyph() })}>
        {index + 1}
      </Text>
    );
  };

  const content = (
    <>
      <View aria-hidden className={styles.markerSlot()}>
        <View className={styles.marker()}>{renderMark()}</View>
      </View>
      <View className={styles.label()}>
        <Text className={styles.title()}>
          {title}
          {Platform.OS === "web" && !pressable && spokenStatuses.length > 0 ? (
            <Text className="sr-only">{`, ${spokenStatuses.join(", ")}`}</Text>
          ) : null}
        </Text>
        {description ? (
          <Text className={styles.description()}>{description}</Text>
        ) : null}
      </View>
    </>
  );

  return (
    <StepItem
      aria-current={pressable ? undefined : ariaCurrent}
      className={styles.item()}
    >
      {/* Always a scope, so that an error coming or going never remounts the
          button, which would lose the focus. */}
      <AccentScope accent={status === "error" ? "danger" : accent}>
        {pressable ? (
          <StepButton
            aria-label={name}
            aria-current={ariaCurrent}
            className={styles.frame()}
            onPress={() => {
              onSelect(value);
            }}
          >
            {content}
          </StepButton>
        ) : (
          <View
            {...(Platform.OS === "web"
              ? undefined
              : { accessible: true, "aria-label": name })}
            className={styles.frame()}
          >
            {content}
          </View>
        )}
      </AccentScope>
      {last ? null : (
        <View pointerEvents="none" className={styles.connector()}>
          <View className={styles.track()}>
            <View className={styles.fill()} />
          </View>
        </View>
      )}
    </StepItem>
  );
}
