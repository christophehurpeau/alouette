import { ToggleButton } from "alouette";
import {
  StarFillIcon,
  StarRegularIcon,
} from "alouette-icons/phosphor-icons/Star";
import { type ReactNode, useState } from "react";

export function ToggleButtonExample(): ReactNode {
  const [favorite, setFavorite] = useState(false);
  return (
    <ToggleButton
      text="Favorite"
      icon={<StarRegularIcon />}
      activeIcon={<StarFillIcon />}
      pressed={favorite}
      onPressedChange={setFavorite}
    />
  );
}
