import Modal from './Modal';
import Button from './Button';

export default function ConfirmDialog({
  open,
  title = 'Konfirmasi hapus',
  message,
  confirmText = 'Hapus',
  onConfirm,
  onClose,
  loading = false
}) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-sm leading-6 text-slate-600">{message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose} disabled={loading}>Batal</Button>
        <Button variant="danger" onClick={onConfirm} loading={loading}>
          {confirmText}
        </Button>
      </div>
    </Modal>
  );
}
