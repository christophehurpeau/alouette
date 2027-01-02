import { XRegularIcon } from "alouette-icons/phosphor-icons/X";
import { type ReactNode, useId } from "react";
import { Platform, type ViewStyle, useWindowDimensions } from "react-native";
import { tv } from "../../core/tv";
import { useScrollEndState } from "../../core/useScrollEndState";
import { IconButton } from "../actions/IconButton";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import { ScrollView } from "../primitives/ScrollView";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { PortalHost } from "./PortalHost";

// Yoga only knows `relative` and `absolute` — `position: sticky` is a web-only
// feature and the class compiles away on native. A component that pins an
// element to the edge of a scroll box has to lay it out differently there.
const supportsStickyPosition = Platform.OS === "web";

// The panel padding is split in half so the web scrollbar sits in a balanced
// gutter: one half stays on the panel (outside the scroll box, between the panel
// edge and the bar), the other moves into the scroll content container (inside
// it, between the bar and the content). The header is outside the scroll box, so
// it carries the inner half itself to stay aligned with the scrolling content;
// the footer carries the bottom half, which the scroll content drops (pb-0).
const dialogPanelVariants = tv({
  slots: {
    inset: "",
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
        inset: "p-sm",
        // As tall as the close button, shown or not, so the title never moves.
        header: "pl-xs min-h-control-sm",
        scrollContent: "p-xs",
        footer: "py-xs",
      },
      md: {
        inset: "p-m",
        header: "pl-m min-h-control-md",
        scrollContent: "p-m",
        footer: "py-sm",
      },
      lg: {
        inset: "p-l",
        header: "pl-l min-h-control-md",
        scrollContent: "p-l",
        footer: "py-m",
      },
    },
    fill: {
      true: {
        inset: "flex-1",
        scroll: "flex-1",
        // Grows to the scroll box, so a short body can fill it and leaves the
        // footer at the bottom of the panel.
        scrollContent: "grow",
        footer: "mt-auto",
      },
      false: { scroll: "shrink" },
    },
    withFooter: {
      true: { scrollContent: "pb-0" },
    },
    // A title too long for one line beside the actions takes the whole width
    // under them: reversed, the wrap leaves the close button in its corner.
    withHeaderActions: {
      true: { header: "flex-wrap-reverse" },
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
  ],
});

/** What every dialog takes from its caller, wherever its panel sits. */
export interface DialogContentProps {
  /** Called when the user presses the close button. */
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
   * button: `soft` neutral `IconButton`s, of `size="sm"` in a `sm` dialog. The
   * actions ending the dialog go in `footer`.
   */
  headerActions?: ReactNode;
  /** Actions row rendered below the body (e.g. Cancel/Confirm buttons). */
  footer?: ReactNode;
  /** Hide the header close button (the dialog stays dismissible otherwise). */
  hideCloseButton?: boolean;
  /** Accessible label for the close button. */
  closeButtonAriaLabel?: string;
  /** ID of the element describing the dialog (announced by assistive tech). */
  "aria-describedby"?: string;
  testID?: string;
}

export interface DialogPanelProps extends DialogContentProps {
  /** Scale of the paddings and of the close button. */
  size: "lg" | "md" | "sm";
  /** The body takes the height the panel already has, instead of giving it. */
  fill?: boolean;
  role?: "alertdialog" | "dialog";
  "aria-modal"?: boolean;
  /** The panel's own classes: its place, its width, its animation. */
  className: string;
  /** Classes of the padded box inside the panel. */
  insetClassName?: string;
  style?: ViewStyle;
}

/** The labelled panel of a dialog: header, scrolling body, pinned footer. */
export function DialogPanel({
  onClose,
  children,
  icon,
  headerActions,
  footer,
  size,
  fill = false,
  title,
  hideCloseButton = false,
  closeButtonAriaLabel = "Close",
  role = "dialog",
  "aria-modal": ariaModal,
  "aria-describedby": ariaDescribedby,
  testID,
  className,
  insetClassName,
  style,
}: DialogPanelProps): ReactNode {
  const { height: windowHeight } = useWindowDimensions();
  const titleId = useId();
  const iconSize = size === "sm" ? "sm" : "md";
  const { isScrolledToEnd, scrollViewProps } = useScrollEndState();
  const styles = dialogPanelVariants({
    size,
    fill,
    withFooter: footer !== undefined,
    withHeaderActions: headerActions !== undefined,
    stuck: footer !== undefined && !isScrolledToEnd,
    detachedFooter: !supportsStickyPosition,
  });
  const footerElement =
    footer === undefined ? null : (
      <View className={styles.footer()}>{footer}</View>
    );

  const content = (
    <View className={styles.inset({ className: insetClassName })}>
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
            footer when the panel hits the screen height. A `fill` panel has
            its height already, which the ScrollView fills. */}
      <ScrollView
        className={styles.scroll()}
        style={fill ? undefined : { maxHeight: windowHeight * 0.7 }}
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
      className={className}
      style={style}
    >
      {ariaModal ? <PortalHost>{content}</PortalHost> : content}
    </View>
  );
}
