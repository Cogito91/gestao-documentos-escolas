import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

const TOAST_EVENT_NAME = 'app_toast_notification';

export const showToast = (message: string, type: ToastType = 'success') => {
  window.dispatchEvent(
    new CustomEvent(TOAST_EVENT_NAME, {
      detail: { message, type },
    })
  );
};

export const ToastContainer: React.FC = () => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const handleToast = (event: Event) => {
      const custom = event as CustomEvent<{ message: string; type: ToastType }>;
      if (!custom.detail?.message) return;
      const id = Date.now() + Math.floor(Math.random() * 1000);
      const item: ToastItem = {
        id,
        message: custom.detail.message,
        type: custom.detail.type || 'success',
      };
      setToasts((prev) => [...prev.slice(-2), item]);

      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    };

    window.addEventListener(TOAST_EVENT_NAME, handleToast);
    return () => window.removeEventListener(TOAST_EVENT_NAME, handleToast);
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed top-4 right-3 left-3 sm:left-auto sm:right-4 z-[9999] flex flex-col items-end gap-2 pointer-events-none"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const styles =
          toast.type === 'error'
            ? 'bg-rose-600 text-white border-rose-500 shadow-rose-900/20'
            : toast.type === 'info'
            ? 'bg-slate-800 text-white border-slate-700 shadow-slate-900/20'
            : 'bg-emerald-600 text-white border-emerald-500 shadow-emerald-900/20';

        const Icon =
          toast.type === 'error'
            ? AlertCircle
            : toast.type === 'info'
            ? Info
            : CheckCircle2;

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto w-full sm:w-auto sm:max-w-sm px-4 py-3 rounded-2xl border shadow-xl flex items-center gap-2.5 animate-fadeIn ${styles}`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="text-xs font-bold leading-snug flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              className="p-1 rounded-lg hover:bg-white/20 transition shrink-0"
              aria-label="Fechar aviso"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
