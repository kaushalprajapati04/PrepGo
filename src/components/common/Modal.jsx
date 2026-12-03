import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import Button from './Button';

// Modal dialog. Escape or overlay click closes it.
const Modal = ({
  open,
  onClose,
  title,
  children,
  footer,
  wide = false,
  labelledBy,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={labelledBy || title}
    >
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-default"
      />
      <div
        className={`relative w-full ${wide ? 'sm:max-w-2xl' : 'sm:max-w-lg'} max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-2xl p-5 sm:p-6`}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-base sm:text-lg font-extrabold text-[#17313C] dark:text-white break-words">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA5] shrink-0"
          >
            <X size={18} />
          </button>
        </div>
        <div className="mt-4 text-sm text-slate-600 dark:text-slate-300">{children}</div>
        {footer && <div className="mt-6 flex flex-col-reverse sm:flex-row justify-end gap-2">{footer}</div>}
      </div>
    </div>,
    document.body
  );
};

export const ModalActions = ({ onCancel, onConfirm, confirmLabel = 'Confirm', confirmVariant = 'primary', loading = false }) => (
  <>
    <Button variant="ghost" onClick={onCancel}>
      Cancel
    </Button>
    <Button variant={confirmVariant} onClick={onConfirm} loading={loading}>
      {confirmLabel}
    </Button>
  </>
);

export default Modal;
