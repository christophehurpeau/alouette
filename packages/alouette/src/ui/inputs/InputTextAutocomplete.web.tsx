import {
  type ComponentRef,
  type ReactNode,
  useImperativeHandle,
  useRef,
} from "react";
import type { TextInput as RNTextInput, View as RNView } from "react-native";
import { AccentScope } from "../containers/AccentScope";
import { Popover } from "../containers/Popover";
import { View } from "../primitives/View";
import { defaultFilterOption } from "./ComboboxListbox";
import { InputText } from "./InputText";
import {
  AutocompleteIcon,
  AutocompleteMenu,
  type InputTextAutocompleteProps,
  useAutocomplete,
} from "./InputTextAutocomplete.shared";

function isSubmitKey(nativeEvent: object): boolean {
  // Safari ends the composition before the Enter that validates it, which only
  // its 229 key code then tells apart.
  // oxlint-disable-next-line typescript/no-deprecated -- no other signal in Safari
  const { key, isComposing, keyCode } = nativeEvent as KeyboardEvent;
  return key === "Enter" && !isComposing && keyCode !== 229;
}

export function InputTextAutocomplete({
  ref,
  filterOption = defaultFilterOption,
  emptyLabel = "No result",
  icon,
  placeholder,
  disabled,
  invalid,
  accent,
  mode,
  className,
  testID,
  onBlur,
  "aria-describedby": ariaDescribedby,
  "aria-required": ariaRequired,
  ...rest
}: InputTextAutocompleteProps): ReactNode {
  const anchorRef = useRef<ComponentRef<typeof RNView>>(null);
  const inputElementRef = useRef<ComponentRef<typeof RNTextInput>>(null);
  const {
    isOpen,
    inputProps,
    closeMenu,
    submitInputValue,
    hasHighlightedOption,
    ...menu
  } = useAutocomplete({
    ...rest,
    disabled,
    filterOption,
    onInputBlur: onBlur,
    scrollIntoView: true,
    inputInPopover: false,
    inputRef: inputElementRef,
  });
  const { ref: inputRef, onKeyDown, onClick, ...restInputProps } = inputProps;

  useImperativeHandle(
    ref,
    () => ({
      focus: () => {
        inputElementRef.current?.focus();
      },
    }),
    [],
  );

  return (
    <>
      <AccentScope accent={accent}>
        {/* The anchor has to be a real box (its rect positions the popover), so
            it — not the input — takes `className`: it is the element the parent
            lays out, and native has no wrapper at all. The input then stretches
            to it. */}
        <View ref={anchorRef} className={className}>
          <InputText
            ref={inputRef}
            mode={mode}
            startSlot={
              icon ? (
                <AutocompleteIcon icon={icon} disabled={disabled} />
              ) : undefined
            }
            placeholder={placeholder}
            invalid={invalid}
            aria-describedby={ariaDescribedby}
            aria-required={ariaRequired}
            testID={testID}
            {...restInputProps}
            // Tapping the input reopens the menu; react-native-web's TextInput
            // forwards `onClick` and drops `onPressIn`.
            onClick={onClick}
            // react-native-web's TextInput replaces `onKeyDown` with its own
            // handler and never calls the one it was given — but that handler does
            // call `onKeyPress`, with the same React keyboard event.
            onKeyPress={(event) => {
              if (
                submitInputValue &&
                !hasHighlightedOption &&
                isSubmitKey(event.nativeEvent)
              ) {
                // Keeps the focus in the field, which react-native-web blurs
                // on Enter, and a surrounding `<form>` from submitting.
                event.preventDefault();
                submitInputValue();
                return;
              }
              onKeyDown?.(event);
            }}
          />
        </View>
      </AccentScope>
      <Popover
        open={isOpen}
        anchorRef={anchorRef}
        accent="neutral"
        onClose={closeMenu}
      >
        <View className="pt-xxs">
          <AutocompleteMenu {...menu} emptyLabel={emptyLabel} />
        </View>
      </Popover>
    </>
  );
}
