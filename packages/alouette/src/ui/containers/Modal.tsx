import { XRegularIcon } from "alouette-icons/phosphor-icons/X";
import { type ReactNode, useId } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Modal as RNModal,
  useWindowDimensions,
} from "react-native";
import type { VariantProps } from "tailwind-variants";
import type { Accent } from "../../core/AlouetteConfig";
import { useReducedMotion } from "../../core/ReducedMotionContext";
import { tv } from "../../core/tv";
import { useSafeAreaInsets } from "../../core/useSafeAreaInsets";
import { useScrollEndState } from "../../core/useScrollEndState";
import { IconButton } from "../actions/IconButton";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import { ScrollView } from "../primitives/ScrollView";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { useHoldWhile } from "./ListHoldContext";
import { PortalAccentScope } from "./PortalAccentScope";
import { PortalClickBoundary } from "./PortalClickBoundary";
import { PortalHost } from "./PortalHost";
import { removeHostDialogRole } from "./removeHostDialogRole";
import { useDocumentScrollLock } from "./useDocumentScrollLock";

// Yoga only knows `relative` and `absolute` — `position: sticky` is a web-only
// feature and the class compiles away on native. A component that pins an
// element to the edge of a scroll box has to lay it out differently there.
const supportsStickyPosition = Platform.OS === "web";

// iOS lays the keyboard over the modal: padding the overlay by its height
// shrinks the panel above it, the footer with it. Android resizes the modal's
// window itself, and web has no keyboard to avoid.
const keyboardAvoidingBehavior = Platform.OS === "ios" ? "padding" : undefined;

// The panel padding is split in half so the web scrollbar sits in a balanced
// gutter: one half stays on the panel (outside the scroll box, between the panel
// edge and the bar), the other moves into the scroll content container (inside
// it, between the bar and the content). The header is outside the scroll box, so
// it carries the inner half itself to stay aligned with the scrolling content;
// the footer carries the bottom half, which the scroll content drops (pb-0).
const modalVariants = tv({
  slots: {
    // The backdrop's padding is the margin kept around the panel.
    overlay: "flex-1 flex-center",
    // w-full so the panel shrinks on small screens; max-w caps it on wide
    // viewports. z-10 keeps it above the backdrop `Modal` renders after it.
    panel: "w-full max-h-full z-10",
    inset: "bg-highlight shadow-l",
    header: "flex-row items-center gap-xs",
    heading: "shrink grow flex-row items-center gap-xs",
    headerEnd: "ml-auto shrink-0 flex-row items-center gap-xxs",
    scroll: "",
    scrollContent: "",
    // `sticky` pins it to the bottom of the scroll box on web. The border is
    // transparent at rest so toggling it can't shift the layout.
    footer:
      "flex-row items-center justify-end gap-m sticky bottom-0 bg-highlight border-t border-transparent",
  },
  variants: {
    size: {
      sm: {
        overlay: "p-l",
        panel: "max-w-[360px]",
        scroll: "shrink",
        inset: "rounded-sm p-sm",
        // As tall as the close button, shown or not, so the title never moves.
        header: "pl-xs min-h-control-sm",
        scrollContent: "p-xs",
        footer: "py-xs",
      },
      md: {
        overlay: "p-l",
        panel: "max-w-[520px]",
        scroll: "shrink",
        inset: "rounded-sm p-m",
        header: "pl-m min-h-control-md",
        scrollContent: "p-m",
        footer: "py-sm",
      },
      lg: {
        overlay: "p-l",
        panel: "max-w-[720px]",
        scroll: "shrink",
        inset: "rounded-md p-l",
        header: "pl-l min-h-control-md",
        scrollContent: "p-l",
        footer: "py-m",
      },
      full: {
        overlay: "p-xs md:p-l",
        panel: "flex-1",
        inset: "flex-1 rounded-sm p-m",
        header: "pl-m min-h-control-md",
        scroll: "flex-1",
        // Grows to the scroll box, so a short body can fill it and leaves the
        // footer at the bottom of the panel.
        scrollContent: "grow p-m",
        footer: "mt-auto py-sm",
      },
    },
    withFooter: {
      true: { scrollContent: "pb-0" },
    },
    // A title too long for one line beside the actions takes the whole width
    // under them: reversed, the wrap leaves the close button in its corner.
    withHeaderActions: {
      true: { header: "flex-wrap-reverse" },
    },
    // Moves only: the modal around it already fades.
    animated: {
      true: { panel: "animate-rise-in" },
    },
    // Native has no sticky positioning, so the footer sits below the scroll box
    // instead of inside it — outside the scroll content container it has to
    // carry that container's horizontal padding itself to stay aligned with the
    // body.
    detachedFooter: {
      true: {},
    },
    // Only while the footer overlaps scrolled-past content does it need a rule
    // separating it from the body; at the end of the scroll it sits in flow.
    stuck: {
      true: { footer: "border-border-muted" },
    },
  },
  compoundVariants: [
    { size: "sm", detachedFooter: true, class: { footer: "px-xs" } },
    { size: "md", detachedFooter: true, class: { footer: "px-m" } },
    { size: "lg", detachedFooter: true, class: { footer: "px-l" } },
    { size: "full", detachedFooter: true, class: { footer: "px-m" } },
  ],
  defaultVariants: { size: "md" },
});

type ModalVariantProps = VariantProps<typeof modalVariants>;

export interface ModalProps {
  /**
   * Controlled: the modal never closes by itself, it asks to through `onClose`.
   */
  visible: boolean;
  /**
   * Called when the user dismisses the modal: backdrop press, close button, the
   * Android back button, or the Escape key (web).
   */
  onClose: () => void;
  children: ReactNode;
  /**
   * Heading rendered in the fixed header (a level-2 heading); also labels the
   * dialog for assistive tech.
   */
  title: string;
  /** Accent-tinted icon rendered before the title in the header. */
  icon?: SVGIconElement;
  /**
   * Controls acting on the content (refresh, a display mode), before the close
   * button: `soft` neutral `IconButton`s, of `size="sm"` in a `sm` modal. The
   * actions ending the dialog go in `footer`.
   */
  headerActions?: ReactNode;
  /** Actions row rendered below the body (e.g. Cancel/Confirm buttons). */
  footer?: ReactNode;
  /**
   * Accent of the icon, the body and the footer. Defaults to the one around the
   * modal.
   */
  accent?: Accent;
  /**
   * `sm`, `md` and `lg` cap the width and follow the content's height. `full`
   * takes the whole screen but a margin, whatever the content, for what needs
   * the room (a diff, a document, a map).
   */
  size?: ModalVariantProps["size"];
  /** Hide the header close button (the modal stays dismissible otherwise). */
  hideCloseButton?: boolean;
  /** Accessible label for the close button. */
  closeButtonAriaLabel?: string;
  /**
   * `alertdialog` for interruptions that require an explicit response
   * (destructive confirmation, errors). Defaults to `dialog`.
   */
  role?: "alertdialog" | "dialog";
  /** ID of the element describing the dialog (announced by assistive tech). */
  "aria-describedby"?: string;
  testID?: string;
}

export interface ModalPanelProps extends Omit<
  ModalProps,
  "accent" | "visible"
> {
  /** `true` under `Modal`; a panel rendered in flow is a non-modal dialog. */
  "aria-modal"?: boolean;
  /** The panel rises into place as it mounts. */
  animated?: boolean;
}

/**
 * The dialog panel of `Modal` without its overlay, so a story can render it in
 * flow: a snapshot never captures the portal an open `Modal` renders into.
 */
export function ModalPanel({
  onClose,
  children,
  icon,
  headerActions,
  footer,
  size = "md",
  title,
  hideCloseButton = false,
  closeButtonAriaLabel = "Close",
  role = "dialog",
  "aria-modal": ariaModal,
  animated = false,
  "aria-describedby": ariaDescribedby,
  testID,
}: ModalPanelProps): ReactNode {
  const { height: windowHeight } = useWindowDimensions();
  const titleId = useId();
  const iconSize = size === "sm" ? "sm" : "md";
  const { isScrolledToEnd, scrollViewProps } = useScrollEndState();
  const styles = modalVariants({
    size,
    withFooter: footer !== undefined,
    withHeaderActions: headerActions !== undefined,
    animated,
    stuck: footer !== undefined && !isScrolledToEnd,
    detachedFooter: !supportsStickyPosition,
  });
  const footerElement =
    footer === undefined ? null : (
      <View className={styles.footer()}>{footer}</View>
    );

  const content = (
    <View className={styles.inset()}>
      {/* Header sits outside the scroll box: the title and the close
            button stay put while the body scrolls under them. */}
      <View className={styles.header()}>
        <View className={styles.heading()}>
          {icon === undefined ? null : (
            <Icon icon={icon} size={24} className="text-accent" />
          )}
          <Text
            nativeID={titleId}
            role="heading"
            aria-level={2}
            className="shrink grow font-heading-bold text-xl leading-tight text-sharp"
          >
            {title}
          </Text>
        </View>
        {headerActions === undefined && hideCloseButton ? null : (
          <View className={styles.headerEnd()}>
            {headerActions}
            {hideCloseButton ? null : (
              <IconButton
                icon={<XRegularIcon />}
                accent="neutral"
                variant="soft"
                size={iconSize}
                aria-label={closeButtonAriaLabel}
                onPress={onClose}
              />
            )}
          </View>
        )}
      </View>

      {/* Pixel maxHeight (not a %) so the ScrollView sizes to its
            content and only scrolls once it exceeds ~70% of the screen;
            `shrink` lets it give way to the header and the detached
            footer when the panel hits the screen height. A `full` panel has
            its height already, which the ScrollView fills. */}
      <ScrollView
        className={styles.scroll()}
        style={size === "full" ? undefined : { maxHeight: windowHeight * 0.7 }}
        contentContainerClassName={styles.scrollContent()}
        {...scrollViewProps}
      >
        {children}

        {/* Web keeps the footer in the scroll content, where `sticky`
              pins it to the bottom edge and the body scrolls under it. */}
        {supportsStickyPosition ? footerElement : null}
      </ScrollView>

      {/* Native has no sticky positioning: the footer sits after the
            scroll box instead. Same result — the ScrollView grows with
            its content up to its maxHeight, so the footer is right below
            short content and pinned under a full-height body. */}
      {supportsStickyPosition ? null : footerElement}
    </View>
  );

  return (
    <View
      aria-modal={ariaModal}
      role={role}
      aria-labelledby={titleId}
      aria-describedby={ariaDescribedby}
      testID={testID}
      className={styles.panel()}
    >
      {ariaModal ? <PortalHost>{content}</PortalHost> : content}
    </View>
  );
}

interface SafeAreaFrameProps {
  children: ReactNode;
}

/**
 * Keeps a `full` panel off the status bar and the home indicator. A component
 * rather than a hook in `Modal`: on native the insets throw without a
 * `SafeAreaProvider`, which the other sizes do not need.
 */
function SafeAreaFrame({ children }: SafeAreaFrameProps): ReactNode {
  const { top, right, bottom, left } = useSafeAreaInsets();
  return (
    <View
      pointerEvents="box-none"
      className="z-10 w-full flex-1"
      style={{
        paddingTop: top,
        paddingRight: right,
        paddingBottom: bottom,
        paddingLeft: left,
      }}
    >
      {children}
    </View>
  );
}

export function Modal({
  visible,
  onClose,
  accent,
  size = "md",
  ...panelProps
}: ModalProps): ReactNode {
  const reducedMotion = useReducedMotion();
  const styles = modalVariants({ size });
  const panel = (
    <ModalPanel
      aria-modal
      size={size}
      animated={!reducedMotion}
      {...panelProps}
      onClose={onClose}
    />
  );
  useHoldWhile(visible);
  useDocumentScrollLock(visible);
  return (
    <RNModal
      ref={removeHostDialogRole}
      transparent
      visible={visible}
      animationType={reducedMotion ? "none" : "fade"}
      onRequestClose={onClose}
    >
      <PortalClickBoundary>
        <PortalAccentScope accent={accent}>
          {/* The tint spans the whole modal, under the keyboard too, rather
              than the backdrop the keyboard padding shortens. */}
          <KeyboardAvoidingView
            behavior={keyboardAvoidingBehavior}
            className="flex-1 bg-translucent"
          >
            <View className={styles.overlay()}>
              {size === "full" ? <SafeAreaFrame>{panel}</SafeAreaFrame> : panel}
              {/* Backdrop is an absolutely-filled sibling behind the panel, so
                  it catches outside clicks without wrapping the panel — clicks
                  inside the panel never reach it. aria-hidden keeps this
                  dismiss target out of the accessibility tree, and
                  focusable={false} (native) / tabIndex={-1} (web) out of the
                  tab order. It comes after the panel: react-native-web's focus
                  trap focuses the first element that takes the focus on
                  opening, which a tabIndex={-1} one does. */}
              <Pressable
                aria-hidden
                focusable={false}
                tabIndex={-1}
                className="absolute inset-0"
                onPress={onClose}
              />
            </View>
          </KeyboardAvoidingView>
        </PortalAccentScope>
      </PortalClickBoundary>
    </RNModal>
  );
}
