import {
  Button,
  DecisionBar,
  ErrorMessage,
  Text,
  View,
  WarningMessage,
} from "alouette";
import type { ReactNode } from "react";
import { Platform } from "react-native";
import type { EditableFileOutcome } from "./editableFileState";

/** The texts of `EditableFile`, beside those of its editor. */
export interface EditableFileLabels {
  save: string;
  revert: string;
  saved: string;
  savedWithWarnings: string;
  conflict: string;
  /** Reads the comparison the editor shows, which native has not. */
  conflictDiff: string;
  conflictDetails: string;
  discardEdits: string;
  keepEdits: string;
}

interface EditableFileNoticeProps {
  outcome: EditableFileOutcome;
  labels: EditableFileLabels;
  onDiscardEdits: () => void;
  onKeepEdits: () => void;
}

function NoticeMessage({
  outcome,
  labels,
  onDiscardEdits,
  onKeepEdits,
}: EditableFileNoticeProps): ReactNode {
  if (outcome.kind === "failed") {
    return <ErrorMessage>{outcome.message}</ErrorMessage>;
  }
  if (outcome.kind === "saved" && outcome.warnings.length > 0) {
    return (
      <WarningMessage>
        <Text className="font-body-bold">{labels.savedWithWarnings}</Text>
        {`\n${outcome.warnings.join("\n")}`}
      </WarningMessage>
    );
  }
  if (outcome.kind === "conflict") {
    return (
      <WarningMessage
        actions={
          <DecisionBar
            dismissText={labels.discardEdits}
            primary={
              <Button
                accent="neutral"
                text={labels.keepEdits}
                onPress={onKeepEdits}
              />
            }
            onDismiss={onDiscardEdits}
          />
        }
      >
        <Text className="font-body-bold">{labels.conflict}</Text>
        {Platform.OS === "web" ? `\n${labels.conflictDiff}` : null}
        {`\n${labels.conflictDetails}`}
      </WarningMessage>
    );
  }
  return null;
}

/**
 * Always mounted: a live region announces what is added to it, not what it comes
 * with. Empty, it is out of the flow, for the column's gap not to double.
 */
export function EditableFileNotice(props: EditableFileNoticeProps): ReactNode {
  const { outcome } = props;
  const empty =
    outcome.kind === "none" ||
    (outcome.kind === "saved" && outcome.warnings.length === 0);
  return (
    <View role="alert" className={empty ? "absolute" : undefined}>
      <NoticeMessage {...props} />
    </View>
  );
}
