import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  text: string;
  confirmLabel: string;
  cancelLabel: string;
  loading?: boolean;
  onConfirm(): void;
  onClose(): void;
}

/**
 * Confirmação de ação destrutiva (sair, remover jogador).
 */
export function ConfirmModal(props: ConfirmModalProps) {
  return (
    <Modal open={props.open} onClose={props.onClose} title={props.title}>
      <p className="text-muted mt-2 text-sm">{props.text}</p>
      <div className="mt-6 flex gap-2">
        <Button variant="ghost" size="sm" block onClick={props.onClose}>
          {props.cancelLabel}
        </Button>
        <Button variant="primary" size="sm" block loading={props.loading} onClick={props.onConfirm}>
          {props.confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
