import {
  type ComponentRef,
  type ReactNode,
  useImperativeHandle,
  useRef,
} from "react";
import type { View as RNView } from "react-native";
import { useAccentOrInheritedOrBrand } from "../../../core/ThemeContext";
import { InteractiveBox } from "../../containers/Box";
import { StableAccentScope } from "../../containers/StableAccentScope";
import type { SVGIconElement } from "../../primitives/Icon";
import { SelectTriggerContent, selectTriggerVariants } from "../Select.shared";
import { useFilterableSelectKeyboard } from "../useFilterableSelectKeyboard";
import { PickerPanel } from "./PickerPanel";
import type { PickerFieldProps } from "./pickerField.shared";
import { usePickerPanel } from "./usePickerPanel";

export interface PickerPanelRenderParams {
  closePanel: () => void;
}

export interface PickerTriggerFieldProps extends Omit<
  PickerFieldProps,
  "clearable"
> {
  /** The value, as text; `undefined` shows the placeholder. */
  text: string | undefined;
  icon: SVGIconElement;
  /** Ends a panel that stays open while a value is picked. */
  doneLabel?: string;
  /** Empties the field; unset, the panel has no such press. */
  onClear?: () => void;
  renderPanel: (params: PickerPanelRenderParams) => ReactNode;
}

/** A field pressed as a whole, like a `Select`, to open its picker. */
export function PickerTriggerField({
  text,
  icon,
  doneLabel,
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
}: PickerTriggerFieldProps): ReactNode {
  const panelAccent = useAccentOrInheritedOrBrand(accent);
  const triggerRef = useRef<ComponentRef<typeof RNView>>(null);
  const { open, panelId, openPanel, closePanel, togglePanel } =
    usePickerPanel(onBlur);
  const { triggerProps } = useFilterableSelectKeyboard(openPanel);
  useImperativeHandle(ref, () => ({
    focus: () => {
      triggerRef.current?.focus();
    },
  }));

  // Untyped by react-native, which ignores them.
  const webAriaProps = {
    "aria-haspopup": "dialog",
    "aria-controls": open ? panelId : undefined,
    "aria-invalid": invalid === true,
    "aria-describedby": ariaDescribedby,
    "aria-required": ariaRequired,
  };

  return (
    <>
      <StableAccentScope accent={invalid ? "danger" : accent}>
        <InteractiveBox
          ref={triggerRef}
          withFocusVisibleOutline={false}
          withPressEffect={false}
          // oxlint-disable-next-line jsx-a11y/role-has-required-aria-props -- aria-controls is in webAriaProps, and only names the panel while it is open
          role="combobox"
          aria-expanded={open}
          aria-disabled={disabled === true}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          {...webAriaProps}
          {...triggerProps}
          disabled={disabled}
          testID={testID}
          className={selectTriggerVariants({ disabled: disabled === true })}
          onPress={togglePanel}
        >
          <SelectTriggerContent
            label={text}
            placeholder={placeholder}
            panelIcon={icon}
            disabled={disabled}
          />
        </InteractiveBox>
      </StableAccentScope>
      <PickerPanel
        id={panelId}
        open={open}
        anchorRef={triggerRef}
        openerRef={triggerRef}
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
