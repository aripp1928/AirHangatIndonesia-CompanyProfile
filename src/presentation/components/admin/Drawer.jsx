import { X } from 'lucide-react';
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll.js';
import { useEscapeKey } from '../../hooks/useEscapeKey.js';

export default function Drawer({ open, eyebrow, title, description, onClose, children, footer, size = 'md' }) {
  useLockBodyScroll(open);
  useEscapeKey(open, onClose);

  if (!open) return null;

  return (
    <div className="drawer" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" className="drawer__backdrop" onClick={onClose} aria-label="Tutup panel" />
      <aside className={`drawer__panel drawer__panel--${size}`}>
        <header className="drawer__head">
          <div>
            {eyebrow ? <span className="admin-page-head__eyebrow">{eyebrow}</span> : null}
            <h2>{title}</h2>
            {description ? <p>{description}</p> : null}
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Tutup panel">
            <X size={20} />
          </button>
        </header>
        <div className="drawer__body">{children}</div>
        {footer ? <footer className="drawer__foot">{footer}</footer> : null}
      </aside>
    </div>
  );
}
