import type { Accent, SVGIconElement } from "alouette";
import { Box, Icon, Text, View } from "alouette";
import { ChatCircleTextRegularIcon } from "alouette-icons/phosphor-icons/ChatCircleText";
import { InfoRegularIcon } from "alouette-icons/phosphor-icons/Info";
import { LightbulbRegularIcon } from "alouette-icons/phosphor-icons/Lightbulb";
import { WarningRegularIcon } from "alouette-icons/phosphor-icons/Warning";
import { WarningOctagonRegularIcon } from "alouette-icons/phosphor-icons/WarningOctagon";
import type { ReactNode } from "react";
import { use } from "react";
import { MarkdownContext } from "./MarkdownContext";
import { getAlertTitle } from "./document/getMarkdownText";
import type { MarkdownAlertKind, MarkdownAlertNode } from "./document/nodes";
import { markdownVariants } from "./markdownVariants";

interface AlertLook {
  accent: Accent;
  icon: SVGIconElement;
}

const getAlertLook = (kind: MarkdownAlertKind): AlertLook => {
  switch (kind) {
    case "tip":
      return { accent: "success", icon: <LightbulbRegularIcon /> };
    case "important":
      return { accent: "brand", icon: <ChatCircleTextRegularIcon /> };
    case "warning":
      return { accent: "warning", icon: <WarningRegularIcon /> };
    case "caution":
      return { accent: "danger", icon: <WarningOctagonRegularIcon /> };
    case "note":
    default:
      return { accent: "info", icon: <InfoRegularIcon /> };
  }
};

export interface MarkdownAlertProps {
  node: MarkdownAlertNode;
  children: ReactNode;
}

/** `> [!NOTE]`: a passage of the text that stands out, not a message of the app. */
export function MarkdownAlert({
  node,
  children,
}: MarkdownAlertProps): ReactNode {
  const { size, labels } = use(MarkdownContext);
  const styles = markdownVariants({ size });
  const title = getAlertTitle(node, labels);
  const look = node.kind === null ? null : getAlertLook(node.kind);
  return (
    <Box
      accent={look?.accent}
      role="note"
      aria-label={title}
      className="gap-xs border-l-4 border-accent pl-m"
    >
      <View className="flex-row gap-xs">
        {look === null ? null : (
          <View className={styles.alertIcon()}>
            <Icon
              icon={look.icon}
              size={size === "sm" ? 16 : 20}
              className="text-accent"
            />
          </View>
        )}
        <Text className={styles.alertTitle()}>{title}</Text>
      </View>
      {children}
    </Box>
  );
}
