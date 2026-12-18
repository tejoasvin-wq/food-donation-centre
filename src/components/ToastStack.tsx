import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useLarder } from '../context/LarderContext';

export function ToastStack() {
  const { toasts, dismissToast } = useLarder();

  return (
    <div className="toast-region" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => {
        const Icon =
          toast.tone === 'success'
            ? CheckCircle2
            : toast.tone === 'warning' || toast.tone === 'error'
              ? AlertTriangle
              : Info;
        const iconColor =
          toast.tone === 'success'
            ? 'var(--color-lime-400)'
            : toast.tone === 'warning'
              ? '#FDE68A'
              : toast.tone === 'error'
                ? '#FCA5A5'
                : 'var(--color-lime-200)';

        return (
          <div
            key={toast.id}
            className={`toast ${toast.tone === 'warning' ? 'toast--warning' : toast.tone === 'error' ? 'toast--error' : ''}`}
            role="status"
          >
            <Icon size={18} className="toast__icon" style={{ color: iconColor }} aria-hidden="true" />
            <div>
              <div className="toast__title">{toast.title}</div>
              {toast.description && <div className="toast__desc">{toast.description}</div>}
            </div>
            <button
              type="button"
              className="toast__close"
              aria-label="Dismiss notification"
              onClick={() => dismissToast(toast.id)}
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
