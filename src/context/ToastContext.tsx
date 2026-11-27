import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { generateId } from '../lib/utils';

type ToastTone = 'success' | 'warning' | 'info' | 'error';

interface ToastItem {
  id: string;
  message: string;
  tone: ToastTone;
}

interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

interface ToastContextValue {
  showToast: (message: string, tone?: ToastTone) => void;
  confirmAction: (options: ConfirmOptions) => Promise<boolean>;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<{
    options: ConfirmOptions;
    resolve: (value: boolean) => void;
  } | null>(null);

  const showToast = useCallback((message: string, tone: ToastTone = 'success') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const confirmAction = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setConfirmState({ options, resolve });
    });
  }, []);

  const handleConfirmClose = (result: boolean) => {
    if (confirmState) {
      confirmState.resolve(result);
      setConfirmState(null);
    }
  };

  return (
    <ToastContext.Provider value={{ showToast, confirmAction }}>
      {children}

      {/* Accessible Toast Stack */}
      <div
        aria-live="polite"
        className="fixed bottom-20 right-4 z-50 flex flex-col gap-2 lg:bottom-6 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex items-center justify-between gap-3 rounded-xl border border-[#343E37] bg-[#202923]/95 backdrop-blur-md px-4 py-3 text-sm text-[#F5F7F5] shadow-lg"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {toast.tone === 'success' && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#78E39B]" />}
              {toast.tone === 'warning' && <AlertTriangle className="h-4 w-4 shrink-0 text-[#F5C76B]" />}
              {toast.tone === 'error' && <AlertTriangle className="h-4 w-4 shrink-0 text-red-400" />}
              {toast.tone === 'info' && <Info className="h-4 w-4 shrink-0 text-[#9DB8FF]" />}
              <span className="truncate">{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              aria-label="Dismiss notification"
              className="shrink-0 rounded-lg p-1 text-[#A6B0A8] hover:text-[#F5F7F5] hover:bg-[#191F1B]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Confirmation Modal */}
      {confirmState && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#343E37] bg-[#191F1B] p-6 shadow-2xl">
            <h3 id="confirm-dialog-title" className="text-lg font-semibold text-[#F5F7F5]">
              {confirmState.options.title}
            </h3>
            <p className="mt-2 text-sm text-[#A6B0A8] leading-relaxed">
              {confirmState.options.message}
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => handleConfirmClose(false)}
                className="min-h-[40px] rounded-xl border border-[#343E37] bg-[#202923] px-4 py-2 text-sm font-medium text-[#F5F7F5] hover:bg-[#2a352e] transition-colors whitespace-nowrap shrink-0"
              >
                {confirmState.options.cancelLabel ?? 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => handleConfirmClose(true)}
                className={
                  confirmState.options.destructive
                    ? 'min-h-[40px] rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500 transition-colors whitespace-nowrap shrink-0'
                    : 'min-h-[40px] rounded-xl bg-[#78E39B] px-4 py-2 text-sm font-semibold text-[#111512] hover:bg-[#66d48a] transition-colors whitespace-nowrap shrink-0'
                }
              >
                {confirmState.options.confirmLabel ?? 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
};

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
