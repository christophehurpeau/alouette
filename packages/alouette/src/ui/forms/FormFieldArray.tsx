import { PlusRegularIcon } from "alouette-icons/phosphor-icons/Plus";
import { TrashRegularIcon } from "alouette-icons/phosphor-icons/Trash";
import {
  type ComponentRef,
  type ReactNode,
  type Ref,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  type ArrayPath,
  type Control,
  type FieldArray,
  type FieldPath,
  type FieldPathValue,
  type FieldValues,
  useFieldArray,
} from "react-hook-form";
import { AccessibilityInfo, Platform, type View as RNView } from "react-native";
import { animationDurationsMs } from "../../animationDurationsMs";
import { useReducedMotion } from "../../core/ReducedMotionContext";
import { tv } from "../../core/tv";
import { Button } from "../actions/Button";
import { IconButton } from "../actions/IconButton";
import { StableAccentScope } from "../containers/StableAccentScope";
import { View } from "../primitives/View";
import { FormItem } from "./FormItem";
import { foldAwayRow } from "./foldAwayRow";
import { foldingRowClassName, unfoldClassName } from "./foldingRowClassName";

// The row carries the gap under it, which then folds with it.
const rowVariants = tv({
  // `will-change-animation`: native remounts the children of a view that loses
  // its animation, and the field just added would lose the focus.
  base: "pb-xs will-change-animation",
  variants: {
    unfolding: { true: [foldingRowClassName, unfoldClassName], false: "" },
  },
});

/**
 * Every path in the form whose value is an array. react-hook-form's own
 * ArrayPath deliberately excludes arrays of primitives, which useFieldArray
 * nonetheless drives fine — a `string[]` field would otherwise resolve to
 * `never` and force a cast at the call site.
 */
export type FormArrayPath<TFieldValues extends FieldValues> = {
  [TPath in FieldPath<TFieldValues>]: NonNullable<
    FieldPathValue<TFieldValues, TPath>
  > extends readonly unknown[]
    ? TPath
    : never;
}[FieldPath<TFieldValues>];

/** The item type of the array `TName` points at. */
export type FormArrayItem<
  TFieldValues extends FieldValues,
  TName extends FormArrayPath<TFieldValues>,
> =
  NonNullable<
    FieldPathValue<TFieldValues, TName>
  > extends readonly (infer TItem)[]
    ? TItem
    : never;

export interface FormFieldArrayProps<
  TFieldValues extends FieldValues,
  TName extends FormArrayPath<TFieldValues>,
> {
  /** From <Form>'s render params. Infers the form type for `name`. */
  control: Control<TFieldValues>;
  /** Path of the array in the form. Its items are objects or raw values. */
  name: TName;
  /** Shown over the list. Numbered, it names each item ("Guests 1"). */
  label: string;
  /** Muted helper text shown under the label (e.g. a minimum-count hint). */
  details?: ReactNode;
  /** Value appended when a new item is added. */
  emptyValue: FormArrayItem<TFieldValues, TName>;
  /**
   * Minimum number of items. The array is padded to this length on mount and
   * the leading `minSize` items cannot be removed.
   */
  minSize?: number;
  /** aria-label for the add button. */
  addLabel?: string;
  /** Disables the add button, e.g. while the last item is still empty. */
  disableAdd?: boolean;
  /** aria-label for each remove button, given the item's own label. */
  removeLabel?: (itemLabel: string) => string;
  /** Renders the fields of one item, bound to paths under its `name`. */
  render: (params: {
    control: Control<TFieldValues>;
    /** Path prefix for this item, e.g. "guests.0". Build sub-paths as `${name}.value`. */
    name: `${TName}.${number}`;
    index: number;
    /** Per-item base accessible name (`${label} ${index + 1}`), e.g. "Guests 1". */
    label: string;
  }) => ReactNode;
}

type PressableElement = ComponentRef<typeof RNView>;

interface FormFieldArrayItemProps<
  TFieldValues extends FieldValues,
  TName extends FormArrayPath<TFieldValues>,
> {
  control: Control<TFieldValues>;
  name: `${TName}.${number}`;
  itemLabel: string;
  removeLabel: string;
  index: number;
  removable: boolean;
  /** Whether the row was just added, read as it mounts. */
  added: boolean;
  onUnfolded: () => void;
  removeButtonRef: Ref<PressableElement>;
  onRemove: () => void;
  render: FormFieldArrayProps<TFieldValues, TName>["render"];
}

// On native, `focus()` is a text-input command; a screen reader's focus is
// moved by an accessibility event instead.
function moveFocusTo(element: PressableElement): void {
  if (Platform.OS === "web") {
    element.focus();
  } else {
    AccessibilityInfo.sendAccessibilityEvent(element, "focus");
  }
}

function FormFieldArrayItem<
  TFieldValues extends FieldValues,
  TName extends FormArrayPath<TFieldValues>,
>({
  control,
  name,
  itemLabel,
  removeLabel,
  index,
  removable,
  added,
  onUnfolded,
  removeButtonRef,
  onRemove,
  render,
}: FormFieldArrayItemProps<TFieldValues, TName>): ReactNode {
  // Hovering the remove button tints the whole row with the danger accent, as
  // an affordance that pressing it will drop the item. StableAccentScope keeps
  // the scope mounted across the toggle so the inputs don't remount.
  const [pendingRemoval, setPendingRemoval] = useState(false);

  const reducedMotion = useReducedMotion();
  const rowRef = useRef<ComponentRef<typeof RNView>>(null);
  const [unfolding, setUnfolding] = useState(added && !reducedMotion);
  const onUnfoldedRef = useRef(onUnfolded);
  onUnfoldedRef.current = onUnfolded;
  useEffect(() => {
    if (!unfolding) return undefined;
    const timer = setTimeout(() => {
      setUnfolding(false);
      onUnfoldedRef.current();
    }, animationDurationsMs.disclose);
    return () => {
      clearTimeout(timer);
    };
  }, [unfolding]);

  return (
    <View ref={rowRef} className={rowVariants({ unfolding })}>
      <StableAccentScope accent={pendingRemoval ? "danger" : undefined}>
        <View className="flex-row gap-sm items-center p-xxs">
          <View className="grow shrink basis-0">
            {render({ control, name, index, label: itemLabel })}
          </View>
          {removable ? (
            <IconButton
              ref={removeButtonRef}
              variant="soft"
              icon={<TrashRegularIcon />}
              aria-label={removeLabel}
              onHoverIn={() => {
                setPendingRemoval(true);
              }}
              onHoverOut={() => {
                setPendingRemoval(false);
              }}
              onPress={() => {
                if (rowRef.current && !reducedMotion) {
                  foldAwayRow(rowRef.current);
                }
                onRemove();
              }}
            />
          ) : null}
        </View>
      </StableAccentScope>
    </View>
  );
}

/**
 * A repeatable list of fields backed by react-hook-form's useFieldArray, taking
 * `control` from <Form>'s render params. FormFieldArray owns only the array
 * label and the add/remove buttons: it is agnostic about what an item contains,
 * its framing included. Multi-field items can each be a card: `<Box
 * className="surface">` on the ground of the screen, `<Box
 * className="surface-flat">` when the form is itself in a card. Each item's
 * inputs (their values, labels and error messages) are the caller's job:
 * `render` receives `control` and the item's path prefix, typed as
 * `${name}.${number}` so `${name}.value` / `${name}.firstName` compose into a
 * real field path for an object item, or `name` binds a raw value directly.
 */
export function FormFieldArray<
  TFieldValues extends FieldValues,
  TName extends FormArrayPath<TFieldValues>,
>({
  control,
  name,
  label,
  details,
  emptyValue,
  minSize = 0,
  addLabel = "Add item",
  disableAdd,
  removeLabel = (itemLabel) => `Remove ${itemLabel}`,
  render,
}: FormFieldArrayProps<TFieldValues, TName>): ReactNode {
  // FormArrayPath also admits arrays of primitives, which react-hook-form's own
  // ArrayPath / FieldArray types reject even though useFieldArray drives them
  // fine at runtime — so the widening is cast away here, once, rather than at
  // every call site.
  const { fields, append, remove } = useFieldArray<TFieldValues>({
    control,
    name: name as ArrayPath<TFieldValues>,
  });
  const appendedItem = emptyValue as FieldArray<
    TFieldValues,
    ArrayPath<TFieldValues>
  >;

  // Pad up to the minimum once on mount, appending the whole shortfall in a
  // single call. The ref keeps StrictMode's double-invoked effect from
  // appending twice.
  const paddedRef = useRef(false);
  useEffect(() => {
    if (paddedRef.current) return;
    paddedRef.current = true;
    const shortfall = minSize - fields.length;
    if (shortfall > 0) {
      append(
        Array.from({ length: shortfall }, () => appendedItem),
        { shouldFocus: false },
      );
    }
  }, [append, appendedItem, fields.length, minSize]);

  // The row to unfold as it mounts, cleared once it has: rows replaced later (a
  // reset gives them new ids, hence new mounts) stand still.
  const [addedIndex, setAddedIndex] = useState<number | null>(null);

  const removeButtonsRef = useRef(new Map<string, PressableElement>());
  const addButtonRef = useRef<PressableElement>(null);

  // The pressed remove button unmounts with its item, which would drop the
  // focus on the page: it goes to the remove button taking its place, else to
  // the one before it, else to the add button.
  function removeItem(index: number): void {
    const removeButtons = removeButtonsRef.current;
    const nextId = fields[index + 1]?.id;
    const previousId = index - 1 >= minSize ? fields[index - 1]?.id : undefined;
    const focusTarget =
      (nextId === undefined ? undefined : removeButtons.get(nextId)) ??
      (previousId === undefined ? undefined : removeButtons.get(previousId)) ??
      addButtonRef.current;
    setAddedIndex(null);
    remove(index);
    if (focusTarget) moveFocusTo(focusTarget);
  }

  return (
    <FormItem
      label={label}
      details={details}
      render={({ labelId, describedBy }) => (
        <View
          role="group"
          aria-labelledby={labelId}
          aria-describedby={describedBy}
        >
          {fields.map((field, index) => (
            <FormFieldArrayItem<TFieldValues, TName>
              key={field.id}
              control={control}
              name={`${name}.${index}`}
              itemLabel={`${label} ${index + 1}`}
              removeLabel={removeLabel(`${label} ${index + 1}`)}
              index={index}
              removable={index >= minSize}
              added={index === addedIndex}
              removeButtonRef={(element) => {
                if (element === null) return;
                removeButtonsRef.current.set(field.id, element);
                return () => {
                  removeButtonsRef.current.delete(field.id);
                };
              }}
              render={render}
              onUnfolded={() => {
                setAddedIndex(null);
              }}
              onRemove={() => {
                removeItem(index);
              }}
            />
          ))}
          <Button
            ref={addButtonRef}
            size="sm"
            accent="neutral"
            icon={<PlusRegularIcon />}
            text={addLabel}
            className="self-start"
            disabled={disableAdd}
            onPress={() => {
              setAddedIndex(fields.length);
              append(appendedItem);
            }}
          />
        </View>
      )}
    />
  );
}
