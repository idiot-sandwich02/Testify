'use client';

import { X } from 'lucide-react';

interface Props {
  open: boolean;
  title: string;
  message?: string;
  children?: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  type?: 'success' | 'error' | 'confirm' | 'info';
  onConfirm?: () => void;
  onClose: () => void;
}

export default function Modal({
  open,
  title,
  message,
  children,
  confirmText = 'OK',
  cancelText,
  type = 'info',
  onConfirm,
  onClose,
}: Props) {
  if (!open) return null;

  const icon = type === 'success' ? '✓' : type === 'error' ? '!' : type === 'confirm' ? '?' : 'i';

  function handleConfirm() {
    if (onConfirm) onConfirm();
    else onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm">
      <div className="app-card w-full max-w-md rounded-2xl p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-600 bg-neutral-900 text-lg font-bold">
              {icon}
            </div>
            <h2 className="text-xl font-bold">{title}</h2>
          </div>
          <button onClick={onClose} className="rounded-md p-1 text-neutral-400 hover:bg-neutral-800 hover:text-white" type="button" aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        {message && <p className="app-muted whitespace-pre-line leading-relaxed">{message}</p>}
        {children && <div className="mt-4">{children}</div>}

        <div className="mt-6 flex justify-end gap-3">
          {cancelText && (
            <button className="app-button-secondary" type="button" onClick={onClose}>
              {cancelText}
            </button>
          )}
          <button className={type === 'confirm' ? 'app-button-danger' : 'app-button'} type="button" onClick={handleConfirm}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
