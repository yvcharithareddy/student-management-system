import { useEffect } from 'react';

export function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Notice({ type = 'error', children, onClose }) {
  if (!children) return null;
  return (
    <div className={`notice ${type}`} role="status">
      <span>{children}</span>
      {onClose && <button className="icon-btn" onClick={onClose} aria-label="Dismiss">✕</button>}
    </div>
  );
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      <div className="page-actions">{children}</div>
    </div>
  );
}

export const Empty = ({ children }) => <div className="empty">{children}</div>;

export const Badge = ({ tone = 'gray', children }) => <span className={`badge ${tone}`}>{children}</span>;

export const gradeTone = (g) => (g === 'F' ? 'red' : g === 'D' || g === 'C' ? 'amber' : 'green');
export const statusTone = { present: 'green', late: 'amber', absent: 'red' };
