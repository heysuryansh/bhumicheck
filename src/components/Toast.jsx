import { useEffect, useRef } from 'react';
import { t } from '../lib/i18n.js';

/* A short message at the bottom of the screen: {text, action?, onAction?, focus?}. With an action, such as undo, it stays
   until it is used or closed. Without one it goes after a while. focus = the button that was pressed is gone, so move there. */
export default function Toast({ toast, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!toast) return;
    if (toast.focus) ref.current?.focus();
    if (toast.action) return;
    const id = setTimeout(onClose, 10000);
    return () => clearTimeout(id);
  }, [toast]);
  return (
    <div className="toasts no-print" role="status">
      {toast && (
        <div className="toast">
          <span>{toast.text}</span>
          {toast.action && <button ref={ref} className="link" onClick={() => { onClose(); toast.onAction(); }}>{toast.action}</button>}
          <button className="toast-close" onClick={onClose} aria-label={t('Close')}>
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
      )}
    </div>
  );
}
