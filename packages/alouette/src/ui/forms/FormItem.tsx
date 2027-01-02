import { AsteriskSimpleRegularIcon } from "alouette-icons/phosphor-icons/AsteriskSimple";
import { WarningRegularIcon } from "alouette-icons/phosphor-icons/Warning";
import { type ReactNode, useId } from "react";
import { Pressable } from "react-native";
import { animationDurationsMs } from "../../animationDurationsMs";
import { tv } from "../../core/tv";
import { useFoldingValue } from "../../core/useFoldingValue";
import { AccentScope } from "../containers/AccentScope";
import { Icon } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";

const labelVariants = tv({
  base: "font-body-bold text-base",
  variants: {
    invalid: { true: "text-accent", false: "" },
  },
});

// The message brings its own gap with it, inside the clipped frame, so the
// form below moves by nothing but the fold.
const formItemErrorVariants = tv({
  slots: {
    frame: "overflow-hidden will-change-animation",
    inset: "px-m pt-xxs",
  },
  variants: {
    phase: {
      idle: {},
      present: {},
      entering: { frame: "animate-disclose-in" },
      leaving: { frame: "animate-disclose-out" },
    },
  },
});

interface FormItemErrorProps {
  error: ReactNode;
  errorId: string;
}

function FormItemError({ error, errorId }: FormItemErrorProps): ReactNode {
  const { shown, phase } = useFoldingValue(
    error || null,
    animationDurationsMs.disclose,
  );
  if (shown === null) return null;
  const isLeaving = phase === "leaving";
  const styles = formItemErrorVariants({ phase });
  return (
    <View aria-hidden={isLeaving} className={styles.frame()}>
      <View className={styles.inset()}>
        <Text
          nativeID={isLeaving ? undefined : errorId}
          role="alert"
          accent="danger"
          className="text-accent text-sm"
        >
          {shown}
        </Text>
      </View>
    </View>
  );
}

export interface FormItemProps {
  /** Shown over the input, which takes its name from it through `labelId`. */
  label: string;
  /** Muted helper text shown between the label and the input. */
  details?: ReactNode;
  /**
   * Message under the input, announced as an alert. It puts the field in error.
   */
  error?: ReactNode;
  /**
   * The field is in error even without an `error` to show (a rule with no
   * message): the label, the marker and the input take the error state, and
   * no message line is rendered. A non-empty `error` implies it.
   */
  invalid?: boolean;
  /**
   * True when `error` is caused by the field being left empty, as opposed to
   * some other validation failure. An empty required field just needs its star
   * recolored: a second warning icon would be a redundant cue.
   */
  isRequiredError?: boolean;
  /** true shows the default marker; any other ReactNode replaces it. */
  required?: ReactNode;
  /**
   * Wraps the rendered content in a left border + padding to visually nest it
   * inside a group. The label stays at full width above the rail.
   */
  indented?: boolean;
  /** Called when the label is pressed, so it can focus the input. */
  onLabelPress?: () => void;
  /**
   * Renders the input, which wires the params to its ARIA attributes and its
   * `invalid` prop.
   */
  render: (params: FormItemRenderParams) => ReactNode;
}

/**
 * What the input rendered by `FormItem` wires to its ARIA attributes, so the
 * field announces and shows the same state as the label and message around it.
 */
export interface FormItemRenderParams {
  /** For `aria-labelledby`. */
  labelId: string;
  /**
   * For `aria-describedby`: the ids of `details` and `error`, whichever are
   * rendered. `undefined` when there is neither.
   */
  describedBy: string | undefined;
  /** True while `error` is shown, or `invalid` is set. For `invalid` on the input. */
  invalid: boolean;
  /** For `aria-required`. */
  required: boolean;
}

/**
 * Label, error message and layout for a single form field. Form-library
 * agnostic: pass the input as a render prop so it can wire aria-labelledby,
 * aria-describedby, invalid and aria-required to the generated state, and
 * onLabelPress so the label can focus it, matching a native <label for> click.
 */
export function FormItem({
  label,
  details,
  error,
  invalid: invalidProp,
  isRequiredError,
  required,
  indented,
  onLabelPress,
  render,
}: FormItemProps): ReactNode {
  const labelId = useId();
  const detailsId = useId();
  const errorId = useId();
  const hasErrorMessage = Boolean(error);
  const invalid = invalidProp === true || hasErrorMessage;
  const showWarningIcon = invalid && !isRequiredError;
  const describedBy =
    [details ? detailsId : null, hasErrorMessage ? errorId : null]
      .filter((id) => id !== null)
      .join(" ") || undefined;
  const content = render({
    labelId,
    describedBy,
    invalid,
    required: Boolean(required),
  });

  // The trailing marker is always the last element after the label text, so
  // the text never shifts position when error/required state changes. The
  // required star is never removed on error — it's only recolored, with the
  // warning icon added alongside it for non-required-emptiness errors.
  const marker = ((): ReactNode => {
    if (required === true) {
      return (
        <View className="flex-row gap-xxs items-center">
          <Icon
            icon={<AsteriskSimpleRegularIcon />}
            size={12}
            className="text-accent"
          />
          {showWarningIcon ? (
            <Icon
              icon={<WarningRegularIcon />}
              size={16}
              className="text-accent"
            />
          ) : null}
        </View>
      );
    }
    if (required) {
      return required;
    }
    if (showWarningIcon) {
      return (
        <Icon icon={<WarningRegularIcon />} size={16} className="text-accent" />
      );
    }
    return null;
  })();

  return (
    <View>
      <View className="gap-xxs">
        <Pressable tabIndex={-1} onPress={onLabelPress}>
          <View>
            <View className="flex-row gap-xxs items-center">
              <Text
                nativeID={labelId}
                accent={invalid ? "danger" : undefined}
                className={labelVariants({ invalid })}
              >
                {label}
              </Text>
              {marker ? (
                <View aria-hidden>
                  {invalid ? (
                    <AccentScope accent="danger">{marker}</AccentScope>
                  ) : (
                    marker
                  )}
                </View>
              ) : null}
            </View>
            {details ? (
              <Text nativeID={detailsId} className="text-muted text-sm">
                {details}
              </Text>
            ) : null}
          </View>
        </Pressable>
        {indented ? (
          <View className="border-l border-border-muted pl-m">{content}</View>
        ) : (
          content
        )}
      </View>
      <FormItemError error={error} errorId={errorId} />
    </View>
  );
}
