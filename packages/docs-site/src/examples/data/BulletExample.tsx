import { Box, Bullet } from "alouette";
import { CheckCircleRegularIcon } from "alouette-icons/phosphor-icons/CheckCircle";
import type { ReactNode } from "react";

export function BulletExample(): ReactNode {
  return (
    <Box accent="brand" className="gap-xs">
      <Bullet icon={<CheckCircleRegularIcon />}>Unlimited projects</Bullet>
      <Bullet icon={<CheckCircleRegularIcon />}>Daily backups</Bullet>
      <Bullet icon={<CheckCircleRegularIcon />}>Email support</Bullet>
    </Box>
  );
}
