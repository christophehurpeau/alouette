import { CaretDownRegularIcon } from "alouette-icons/phosphor-icons/CaretDown";
import { CaretLeftRegularIcon } from "alouette-icons/phosphor-icons/CaretLeft";
import { CaretRightRegularIcon } from "alouette-icons/phosphor-icons/CaretRight";
import { CaretUpRegularIcon } from "alouette-icons/phosphor-icons/CaretUp";
import type { ReactNode } from "react";
import { IconButton } from "../../actions/IconButton";
import { PressableBox } from "../../actions/PressableBox";
import { Icon } from "../../primitives/Icon";
import { Text } from "../../primitives/Text";
import { View } from "../../primitives/View";

export interface CalendarHeaderProps {
  monthLabel: string;
  choosingYear: boolean;
  previousMonthDisabled: boolean;
  nextMonthDisabled: boolean;
  previousMonthLabel: string;
  nextMonthLabel: string;
  chooseYearLabel: string;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onToggleYears: () => void;
}

export function CalendarHeader({
  monthLabel,
  choosingYear,
  previousMonthDisabled,
  nextMonthDisabled,
  previousMonthLabel,
  nextMonthLabel,
  chooseYearLabel,
  onPreviousMonth,
  onNextMonth,
  onToggleYears,
}: CalendarHeaderProps): ReactNode {
  return (
    <View className="flex-row items-center justify-between">
      <PressableBox
        variant="soft"
        aria-label={`${monthLabel}, ${chooseYearLabel}`}
        aria-expanded={choosingYear}
        className="flex-row items-center gap-xxs rounded-full min-h-control-md px-sm"
        onPress={onToggleYears}
      >
        <Text
          aria-live="polite"
          numberOfLines={1}
          className="shrink font-body-bold text-base"
        >
          {monthLabel}
        </Text>
        <Icon
          icon={
            choosingYear ? <CaretUpRegularIcon /> : <CaretDownRegularIcon />
          }
          size={16}
          className="text-muted"
        />
      </PressableBox>
      {choosingYear ? null : (
        <View className="flex-row">
          <IconButton
            variant="soft"
            icon={<CaretLeftRegularIcon />}
            size="md"
            aria-label={previousMonthLabel}
            disabled={previousMonthDisabled}
            onPress={onPreviousMonth}
          />
          <IconButton
            variant="soft"
            icon={<CaretRightRegularIcon />}
            size="md"
            aria-label={nextMonthLabel}
            disabled={nextMonthDisabled}
            onPress={onNextMonth}
          />
        </View>
      )}
    </View>
  );
}
