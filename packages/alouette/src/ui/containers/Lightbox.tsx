import { CaretLeftRegularIcon } from "alouette-icons/phosphor-icons/CaretLeft";
import { CaretRightRegularIcon } from "alouette-icons/phosphor-icons/CaretRight";
import { XRegularIcon } from "alouette-icons/phosphor-icons/X";
import {
  Children,
  type ComponentRef,
  type ReactElement,
  type ReactNode,
  isValidElement,
  useRef,
  useState,
} from "react";
import { Modal as RNModal, type View as RNView, StatusBar } from "react-native";
import { useReducedMotion } from "../../core/ReducedMotionContext";
import { useSafeAreaInsets } from "../../core/useSafeAreaInsets";
import { IconButton } from "../actions/IconButton";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { LightboxStage } from "./LightboxStage";
import { useHoldWhile } from "./ListHoldContext";
import { PortalAccentScope } from "./PortalAccentScope";
import { PortalClickBoundary } from "./PortalClickBoundary";
import { removeHostDialogRole } from "./removeHostDialogRole";
import { useDocumentScrollLock } from "./useDocumentScrollLock";
import {
  useLightboxKeyboard,
  useStepButtonsFocus,
} from "./useLightboxKeyboard";

interface LightboxLabels {
  /** Accessible label for the close button. */
  closeButtonAriaLabel?: string;
  previousLabel?: string;
  nextLabel?: string;
  /** Position of an image, from 1. Defaults to "2 of 5". */
  positionLabel?: (position: number, count: number) => string;
}

interface LightboxNavigationProps extends Pick<
  LightboxLabels,
  "nextLabel" | "positionLabel" | "previousLabel"
> {
  index: number;
  count: number;
  goTo: (index: number) => void;
}

function LightboxNavigation({
  index,
  count,
  goTo,
  previousLabel = "Previous image",
  nextLabel = "Next image",
  positionLabel = (position, total) => `${position} of ${total}`,
}: LightboxNavigationProps): ReactNode {
  const previousRef = useRef<ComponentRef<typeof RNView>>(null);
  const nextRef = useRef<ComponentRef<typeof RNView>>(null);
  const hasPrevious = index > 0;
  const hasNext = index < count - 1;
  useStepButtonsFocus({ hasPrevious, hasNext, previousRef, nextRef });

  return (
    <View className="flex-row flex-center gap-xs px-xs pb-xs pt-m">
      <IconButton
        ref={previousRef}
        accent="neutral"
        icon={<CaretLeftRegularIcon />}
        aria-label={previousLabel}
        disabled={!hasPrevious}
        onPress={() => {
          goTo(index - 1);
        }}
      />
      <Text
        aria-live="polite"
        className="min-w-[88px] text-center text-sm tabular-nums"
      >
        {positionLabel(index + 1, count)}
      </Text>
      <IconButton
        ref={nextRef}
        accent="neutral"
        icon={<CaretRightRegularIcon />}
        aria-label={nextLabel}
        disabled={!hasNext}
        onPress={() => {
          goTo(index + 1);
        }}
      />
    </View>
  );
}

export interface LightboxPanelProps extends LightboxLabels {
  /** Names the dialog. */
  "aria-label": string;
  /** `true` under `Lightbox`; a panel rendered in flow is a non-modal dialog. */
  "aria-modal"?: boolean;
  /** `LightboxImage`s, one per child: a fragment counts as one. */
  children: ReactNode;
  /** The image shown, from 0. */
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

function toImages(children: ReactNode): ReactElement[] {
  return Children.toArray(children).filter((child) => isValidElement(child));
}

function clampIndex(index: number, count: number): number {
  return Math.max(0, Math.min(index, count - 1));
}

/**
 * The stage and the controls of `Lightbox` without its portal, so a story can
 * render them in flow. Always dark: a photo is judged against black.
 */
export function LightboxPanel({
  "aria-label": ariaLabel,
  "aria-modal": ariaModal,
  children,
  index: requestedIndex,
  onIndexChange,
  onClose,
  closeButtonAriaLabel = "Close",
  ...navigationLabels
}: LightboxPanelProps): ReactNode {
  const { top, right, bottom, left } = useSafeAreaInsets();
  const images = toImages(children);
  const count = images.length;
  const index = clampIndex(requestedIndex, count);

  return (
    <PortalAccentScope mode="dark" accent="neutral">
      <View
        role="dialog"
        aria-modal={ariaModal}
        aria-label={ariaLabel}
        className="flex-1 bg-black"
        style={{
          paddingTop: top,
          paddingRight: right,
          paddingBottom: bottom,
          paddingLeft: left,
        }}
      >
        <View className="flex-row justify-end p-xs">
          <IconButton
            accent="neutral"
            variant="soft"
            icon={<XRegularIcon />}
            aria-label={closeButtonAriaLabel}
            onPress={onClose}
          />
        </View>
        <LightboxStage
          images={images}
          index={index}
          onIndexChange={onIndexChange}
          onClose={onClose}
        />
        {count > 1 ? (
          <LightboxNavigation
            {...navigationLabels}
            index={index}
            count={count}
            goTo={onIndexChange}
          />
        ) : (
          <View className="h-m" />
        )}
      </View>
    </PortalAccentScope>
  );
}

interface UseShownIndexParams {
  visible: boolean;
  index: number | undefined;
  defaultIndex: number;
}

/**
 * Each opening starts from `defaultIndex`, and the image shown last stays while
 * the lightbox fades out, whatever the app resets as it closes.
 */
function useShownIndex({
  visible,
  index,
  defaultIndex,
}: UseShownIndexParams): readonly [number, (index: number) => void] {
  const [shownIndex, setShownIndex] = useState(index ?? defaultIndex);
  const [wasVisible, setWasVisible] = useState(visible);
  const current = ((): number => {
    if (!visible) return shownIndex;
    if (index !== undefined) return index;
    return wasVisible ? shownIndex : defaultIndex;
  })();
  if (visible !== wasVisible) setWasVisible(visible);
  if (current !== shownIndex) setShownIndex(current);
  return [current, setShownIndex];
}

export interface LightboxProps extends LightboxLabels {
  visible: boolean;
  /**
   * Called when the user dismisses the lightbox: close button, press beside the
   * image, the Android back button, or the Escape key (web).
   */
  onClose: () => void;
  /** Names the dialog. */
  "aria-label": string;
  /** `LightboxImage`s, one per child: a fragment counts as one. */
  children: ReactNode;
  /** Controlled image shown, from 0. */
  index?: number;
  /** The image each opening starts from, for uncontrolled usage. */
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
}

/** One image, or a few to step through, over the whole screen. */
export function Lightbox({
  visible,
  onClose,
  index: controlledIndex,
  defaultIndex = 0,
  onIndexChange,
  children,
  ...panelProps
}: LightboxProps): ReactNode {
  const reducedMotion = useReducedMotion();
  const [shownIndex, setShownIndex] = useShownIndex({
    visible,
    index: controlledIndex,
    defaultIndex,
  });
  const count = toImages(children).length;
  const index = clampIndex(shownIndex, count);
  const goTo = (next: number): void => {
    if (controlledIndex === undefined) setShownIndex(next);
    onIndexChange?.(next);
  };
  useLightboxKeyboard({
    enabled: visible && count > 1,
    previousIndex: index > 0 ? index - 1 : undefined,
    nextIndex: index < count - 1 ? index + 1 : undefined,
    goTo,
  });
  useHoldWhile(visible);
  useDocumentScrollLock(visible);

  return (
    <RNModal
      ref={removeHostDialogRole}
      transparent
      visible={visible}
      animationType={reducedMotion ? "none" : "fade"}
      // iOS keeps a modal in portrait otherwise, even in an app that rotates.
      supportedOrientations={["portrait", "landscape"]}
      onRequestClose={onClose}
    >
      <StatusBar barStyle="light-content" />
      <PortalClickBoundary>
        <LightboxPanel
          {...panelProps}
          aria-modal
          index={index}
          onIndexChange={goTo}
          onClose={onClose}
        >
          {children}
        </LightboxPanel>
      </PortalClickBoundary>
    </RNModal>
  );
}
