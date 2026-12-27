import {
  type ComponentRef,
  type ReactNode,
  useImperativeHandle,
  useRef,
} from "react";
import type { TextInput as RNTextInput, View as RNView } from "react-native";
import { useAccentOrInheritedOrBrand } from "../../../core/ThemeContext";
import { IconButton } from "../../actions/IconButton";
import { StableAccentScope } from "../../containers/StableAccentScope";
import type { SVGIconElement } from "../../primitives/Icon";
import { View } from "../../primitives/View";
import { InputText, type InputTextProps } from "../InputText";
import { PickerPanel } from "./PickerPanel";
import type { PickerTriggerFieldProps } from "./PickerTriggerField";
import type { PickerTextFieldProps } from "./pickerField.shared";
import { usePickerPanel } from "./usePickerPanel";

export interface PickerTextInputFieldProps
  extends
    Omit<PickerTriggerFieldProps, "text">,
    Omit<PickerTextFieldProps, "onTextErrorChange">,
    Pick<InputTextProps, "inputMode"> {
  text: string;
  openLabel: string;
  activeIcon: SVGIconElement;
  onChangeText: (text: string) => void;
  /** The text is final: the field lost the focus, or Enter was pressed. */
  onCommitText: () => void;
}

/** Web's field: typed in, with a button opening the picker at its end. */
export function PickerTextField({
  text,
  icon,
  activeIcon,
  openLabel,
  doneLabel,
  inputMode,
  onChangeText,
  onCommitText,
  onSubmitEditing,
  onClear,
  renderPanel,
  placeholder,
  disabled,
  invalid,
  accent,
  clearLabel = "Clear",
  onBlur,
  ref,
  testID,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  "aria-describedby": ariaDescribedby,
  "aria-required": ariaRequired,
}: PickerTextInputFieldProps): ReactNode {
  const panelAccent = useAccentOrInheritedOrBrand(accent);
  const fieldRef = useRef<ComponentRef<typeof RNView>>(null);
  const inputRef = useRef<ComponentRef<typeof RNTextInput>>(null);
  const openerRef = useRef<ComponentRef<typeof RNView>>(null);
  const { open, panelId, closePanel, togglePanel } = usePickerPanel(onBlur);
  useImperativeHandle(ref, () => ({
    focus: () => {
      inputRef.current?.focus();
    },
  }));
  const popupProps = {
    "aria-haspopup": "dialog",
    "aria-controls": open ? panelId : undefined,
  };

  return (
    <>
      <StableAccentScope accent={accent}>
        <View ref={fieldRef}>
          <InputText
            ref={inputRef}
            value={text}
            placeholder={placeholder}
            disabled={disabled}
            invalid={invalid}
            inputMode={inputMode}
            autoComplete="off"
            autoCorrect={false}
            testID={testID}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledby}
            aria-describedby={ariaDescribedby}
            aria-required={ariaRequired}
            endSlot={
              <IconButton
                ref={openerRef}
                variant="soft"
                size="sm"
                icon={icon}
                activeIcon={activeIcon}
                aria-label={openLabel}
                aria-expanded={open}
                {...popupProps}
                disabled={disabled}
                onPress={togglePanel}
              />
            }
            onChangeText={onChangeText}
            onSubmitEditing={() => {
              onCommitText();
              onSubmitEditing?.();
            }}
            onBlur={(event) => {
              onCommitText();
              const { relatedTarget } =
                event.nativeEvent as unknown as FocusEvent;
              const field = fieldRef.current as unknown as HTMLElement | null;
              if (!field?.contains(relatedTarget as Node | null)) onBlur?.();
            }}
          />
        </View>
      </StableAccentScope>
      <PickerPanel
        id={panelId}
        open={open}
        anchorRef={fieldRef}
        openerRef={openerRef}
        align="end"
        accent={panelAccent}
        clearLabel={clearLabel}
        doneLabel={doneLabel}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        onClear={
          onClear
            ? () => {
                onClear();
                closePanel();
              }
            : undefined
        }
        onDone={closePanel}
        onClose={closePanel}
      >
        {renderPanel({ closePanel })}
      </PickerPanel>
    </>
  );
}
