'use client';

import { useEffect } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { useKanbanStore } from '@/store/useKanbanStore';

export function ConfirmDeleteModal() {
  const deletingTask = useKanbanStore((state) => state.deletingTask);
  const isSubmitting = useKanbanStore((state) => state.isSubmitting);
  const closeDeleteModal = useKanbanStore((state) => state.closeDeleteModal);
  const deleteTask = useKanbanStore((state) => state.deleteTask);

  useEffect(() => {
    if (!deletingTask) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        closeDeleteModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [deletingTask, isSubmitting, closeDeleteModal]);

  if (!deletingTask) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#171923]/40 p-4 backdrop-blur-[2px]"
      onClick={() => {
        if (!isSubmitting) closeDeleteModal();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        className="w-full max-w-md rounded-2xl border border-[#E8EAF0] bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FDECEC] text-[#E05252]">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h2
              id="delete-modal-title"
              className="text-base font-semibold text-[#171923]"
            >
              Supprimer cette tâche ?
            </h2>
            <p className="mt-1 text-sm text-[#737B8C]">
              La tâche{' '}
              <span className="font-medium text-[#171923]">
                « {deletingTask.title} »
              </span>{' '}
              sera définitivement supprimée de la base de données.
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={closeDeleteModal}
            disabled={isSubmitting}
            className="rounded-lg border border-[#E8EAF0] bg-white px-4 py-2 text-sm font-medium text-[#171923] transition-colors hover:bg-[#F7F8FC] disabled:opacity-50"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={() => void deleteTask(deletingTask.id)}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-lg bg-[#E05252] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#C53939] focus:outline-none focus:ring-2 focus:ring-[#E05252]/30 disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Supprimer
          </button>
        </div>
      </div>
    </div>
  );
}
