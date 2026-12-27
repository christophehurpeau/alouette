import { type ReactNode, useImperativeHandle } from "react";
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

/**
 * Native presents the combobox as a sheet: a `Modal` resigns the keyboard of
 * whatever is behind it, so the editable input has to live inside the overlay,
 * and the field left in the layout is a read-only trigger showing the current
 * text.
 */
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
  const {
    isOpen,
    currentInputValue,
    inputProps,
    openMenu,
    closeMenu,
    submitInputValue,
    ...menu
  } = useAutocomplete({
    ...rest,
    disabled,
    filterOption,
    onMenuClose: onBlur,
    scrollIntoView: false,
    inputInPopover: true,
  });
  // `onKeyDown` is web-only: on native `onKeyPress` carries an RN event
  // downshift cannot read, and there is no keyboard navigation to drive anyway.
  const { ref: inputRef, onKeyDown, onClick, ...restInputProps } = inputProps;

  useImperativeHandle(
    ref,
    () => ({
      focus: () => {
        if (!disabled) openMenu();
      },
    }),
    [disabled, openMenu],
  );

  return (
    <>
      <AccentScope accent={accent}>
        <InputText
          readOnly
          // oxlint-disable-next-line jsx-a11y/role-has-required-aria-props -- React Native has no aria-controls (the .web.tsx input gets it from downshift)
          role="combobox"
          aria-expanded={isOpen}
          aria-label={rest["aria-label"]}
          aria-labelledby={rest["aria-labelledby"]}
          aria-describedby={ariaDescribedby}
          aria-required={ariaRequired}
          value={currentInputValue}
          mode={mode}
          startSlot={
            icon ? (
              <AutocompleteIcon icon={icon} disabled={disabled} />
            ) : undefined
          }
          placeholder={placeholder}
          disabled={disabled}
          invalid={invalid}
          testID={testID}
          className={className}
          onPressIn={() => {
            if (!disabled) openMenu();
          }}
        />
      </AccentScope>
      <Popover
        open={isOpen}
        placement="top"
        accent="neutral"
        aria-label={rest["aria-label"]}
        onClose={closeMenu}
      >
        <View className="gap-xs">
          <InputText
            ref={inputRef}
            // The sheet exists only to type in, and downshift's own focus
            // effect is a no-op on native (it needs `environment.document`).
            // oxlint-disable-next-line jsx-a11y/no-autofocus
            autoFocus
            mode={mode ?? "search"}
            startSlot={icon ? <AutocompleteIcon icon={icon} /> : undefined}
            placeholder={placeholder}
            {...restInputProps}
            // The native build returns `onPress` from `getInputProps`; RN's
            // TextInput takes `onPressIn`.
            onPressIn={onClick}
            onSubmitEditing={submitInputValue}
          />
          <AutocompleteMenu {...menu} emptyLabel={emptyLabel} />
        </View>
      </Popover>
    </>
  );
}
