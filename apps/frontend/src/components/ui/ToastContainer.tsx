'use client';

import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useKanbanStore } from '@/store/useKanbanStore';

export function ToastContainer() {
  const toasts = useKanbanStore((state) => state.toasts);
  const dismissToast = useKanbanStore((state) => state.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.variant === 'success';
        const isError = toast.variant === 'error';

        return (
          <div
            key={toast.id}
            role="status"
            className={`flex items-start gap-3 rounded-xl border bg-white p-3.5 shadow-lg transition-all ${
              isError
                ? 'border-[#F9D0D0]'
                : isSuccess
                  ? 'border-[#C6EFD9]'
                  : 'border-[#E8EAF0]'
            }`}
          >
            {isSuccess ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A36A]" />
            ) : isError ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E05252]" />
            ) : (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#635BFF]" />
            )}

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#171923]">
                {toast.title}
              </p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-[#737B8C]">
                  {toast.description}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Fermer la notification"
              className="rounded-md p-1 text-[#737B8C] transition-colors hover:bg-[#F7F8FC] hover:text-[#171923]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
