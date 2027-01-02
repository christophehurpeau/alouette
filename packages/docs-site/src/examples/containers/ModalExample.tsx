import { Button, DecisionBar, Modal, Paragraph } from "alouette";
import { type ReactNode, useState } from "react";

export function ModalExample(): ReactNode {
  const [open, setOpen] = useState(false);

  function close(): void {
    setOpen(false);
  }

  return (
    <>
      <Button
        text="Show the access rights"
        onPress={() => {
          setOpen(true);
        }}
      />
      <Modal
        visible={open}
        title="Access rights"
        footer={
          <DecisionBar primary={<Button text="Done" onPress={close} />} />
        }
        onClose={close}
      >
        <Paragraph>
          Members can edit the project. Guests can only read it.
        </Paragraph>
      </Modal>
    </>
  );
}
