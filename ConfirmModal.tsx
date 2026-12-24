import { Button } from "./Button";
import { Modal } from "./Modal";

interface Props {
  open: boolean;
  title: string;
  text: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmModal({ open, title, text, confirmLabel, onConfirm, onClose }: Props) {
  return (
    <Modal open={open} onClose={onClose} title={title} center>
      <p className="mb-5">{text}</p>
      <div className="space-y-2">
        <Button variant="danger" onClick={onConfirm}>{confirmLabel}</Button>
        <Button variant="outline" onClick={onClose}>Keep it</Button>
      </div>
    </Modal>
  );
}
