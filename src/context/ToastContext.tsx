import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, Sparkles, AlertCircle, X } from 'lucide-react';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone?: 'lime' | 'info' | 'error';
}

interface ToastContextValue {
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [{ id, ...toast }, ...prev].slice(0, 3));
      setTimeout(() => dismiss(id), 4200);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-20 right-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2 lg:bottom-5"
      >
        {toasts.map((t) => {
          const Icon =
            t.tone === 'error'
              ? AlertCircle
              : t.tone === 'lime'
                ? CheckCircle2
                : Sparkles;
          return (
            <div
              key={t.id}
              className="pointer-events-auto flex items-start gap-2.5 rounded-xl border border-[#C6F432]/40 bg-[#121216]/95 p-3.5 text-white shadow-[0_12px_32px_rgba(0,0,0,0.6)] backdrop-blur-md animate-fade-up"
            >
              <Icon
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  t.tone === 'error' ? 'text-rose-400' : 'text-[#C6F432]'
                }`}
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-white">{t.title}</p>
                {t.description && (
                  <p className="mt-0.5 text-[11px] text-zinc-400 line-clamp-2">
                    {t.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                className="rounded p-0.5 text-zinc-500 hover:text-white"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
