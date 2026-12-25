import { AlertTriangle, Trash2 } from 'lucide-react';
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll.js';
import { useEscapeKey } from '../../hooks/useEscapeKey.js';

export default function ConfirmDialog({
  open,
  title = 'Hapus item ini?',
  message = 'Tindakan ini tidak dapat dibatalkan.',
  confirmLabel = 'Hapus',
  cancelLabel = 'Batal',
  tone = 'danger',
  onConfirm,
  onClose,
}) {
  useLockBodyScroll(open);
  useEscapeKey(open, onClose);

  if (!open) return null;

  return (
    <div className="modal" role="alertdialog" aria-modal="true" aria-label={title}>
      <button type="button" className="modal__backdrop" onClick={onClose} aria-label="Tutup dialog" />
      <div className="modal__card">
        <span className={`modal__icon modal__icon--${tone}`}>
          <AlertTriangle size={24} aria-hidden="true" />
        </span>
        <h2>{title}</h2>
        <p>{message}</p>
        <div className="modal__actions">
          <button type="button" className="btn btn--outline-dark btn--sm" onClick={onClose}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`btn btn--sm ${tone === 'danger' ? 'btn--danger' : 'btn--primary'}`}
            onClick={onConfirm}
          >
            {tone === 'danger' ? <Trash2 size={15} aria-hidden="true" /> : null}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
