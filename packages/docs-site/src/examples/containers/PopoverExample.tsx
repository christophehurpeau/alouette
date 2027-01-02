import { Box, Button, Paragraph, Popover, type View } from "alouette";
import { type ComponentRef, type ReactNode, useRef, useState } from "react";

export function PopoverExample(): ReactNode {
  const anchorRef = useRef<ComponentRef<typeof View>>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        ref={anchorRef}
        aria-expanded={open}
        text="Access"
        onPress={() => {
          setOpen(!open);
        }}
      />
      <Popover
        open={open}
        anchorRef={anchorRef}
        width="content"
        aria-label="Access"
        onClose={() => {
          setOpen(false);
        }}
      >
        <Box className="surface-popover max-w-[280px]">
          <Paragraph>Anyone with the link can read the project.</Paragraph>
        </Box>
      </Popover>
    </>
  );
}
