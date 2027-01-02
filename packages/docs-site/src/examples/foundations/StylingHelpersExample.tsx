import { Text, View, tv } from "alouette";
import type { ReactNode } from "react";

const stepVariants = tv({
  slots: {
    root: "flex-row items-center gap-xs",
    dot: "size-[12px] rounded-full",
    label: "",
  },
  variants: {
    done: {
      true: { dot: "bg-accent", label: "text-muted" },
      false: { dot: "border-2 border-border-sharp", label: "text-sharp" },
    },
  },
  defaultVariants: { done: false },
});

interface StepProps {
  label: string;
  done?: boolean;
  className?: string;
}

function Step({ label, done, className }: StepProps): ReactNode {
  const styles = stepVariants({ done });
  return (
    <View className={styles.root({ className })}>
      <View className={styles.dot()} />
      <Text className={styles.label()}>{label}</Text>
    </View>
  );
}

export function StylingHelpersExample(): ReactNode {
  return (
    <View className="gap-xs">
      <Step done label="Create the project" />
      <Step label="Invite the team" />
    </View>
  );
}
