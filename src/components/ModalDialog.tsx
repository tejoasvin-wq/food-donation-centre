import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  width?: number;
}

export function ModalDialog({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  width = 560,
}: ModalDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleClose = () => {
    const dialog = ref.current;
    if (dialog) dialog.returnValue = '';
    onClose();
  };

  // Pointer fallback for light dismiss where closedby="any" is unsupported
  const isOutside = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = ref.current;
    if (!dialog) return false;
    const rect = dialog.getBoundingClientRect();
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  };

  return (
    <dialog
      ref={ref}
      className="larder-dialog"
      style={{ width: `min(${width}px, calc(100vw - 2rem))` }}
      aria-labelledby={titleId}
      onClose={handleClose}
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      onPointerDown={(e) => {
        pressedOutsideRef.current = isOutside(e);
      }}
      onPointerUp={(e) => {
        if (pressedOutsideRef.current && isOutside(e)) {
          handleClose();
        }
        pressedOutsideRef.current = false;
      }}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="larder-dialog__header">
        <div>
          <h1 id={titleId} className="larder-dialog__title">
            {title}
          </h1>
          {subtitle && (
            <p style={{ marginTop: 4, fontSize: '0.86rem', color: 'var(--color-ink-600)' }}>
              {subtitle}
            </p>
          )}
        </div>
        <button
          type="button"
          className="btn btn--ghost btn--icon"
          onClick={handleClose}
          aria-label="Close dialog"
        >
          <X size={20} />
        </button>
      </div>
      <div className="larder-dialog__body">{children}</div>
      {footer && <div className="larder-dialog__footer">{footer}</div>}
    </dialog>
  );
}
