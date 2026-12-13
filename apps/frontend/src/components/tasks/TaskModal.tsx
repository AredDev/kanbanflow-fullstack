'use client';

import { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { KANBAN_COLUMNS } from '@/lib/constants';
import { useKanbanStore } from '@/store/useKanbanStore';
import { TaskPriority, TaskStatus } from '@/types/kanban';

export function TaskModal() {
  const isOpen = useKanbanStore((state) => state.isTaskModalOpen);
  const editingTask = useKanbanStore((state) => state.editingTask);
  const defaultStatus = useKanbanStore((state) => state.defaultModalStatus);
  const users = useKanbanStore((state) => state.users);
  const isSubmitting = useKanbanStore((state) => state.isSubmitting);
  const closeTaskModal = useKanbanStore((state) => state.closeTaskModal);
  const addTask = useKanbanStore((state) => state.addTask);
  const updateTask = useKanbanStore((state) => state.updateTask);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('TODO');
  const [priority, setPriority] = useState<TaskPriority>('MEDIUM');
  const [assigneeId, setAssigneeId] = useState<string>('');
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description ?? '');
      setStatus(editingTask.status);
      setPriority(editingTask.priority);
      setAssigneeId(editingTask.assigneeId ?? '');
    } else {
      setTitle('');
      setDescription('');
      setStatus(defaultStatus);
      setPriority('MEDIUM');
      setAssigneeId('');
    }
    setValidationError(null);
  }, [isOpen, editingTask, defaultStatus]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        closeTaskModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, closeTaskModal]);

  if (!isOpen) return null;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setValidationError('Le titre de la tâche est obligatoire.');
      return;
    }

    if (trimmedTitle.length > 150) {
      setValidationError('Le titre ne peut pas dépasser 150 caractères.');
      return;
    }

    if (description.trim().length > 2000) {
      setValidationError(
        'La description ne peut pas dépasser 2000 caractères.',
      );
      return;
    }

    setValidationError(null);

    const payload = {
      title: trimmedTitle,
      description: description.trim() ? description.trim() : null,
      status,
      priority,
      assigneeId: assigneeId || null,
    };

    if (editingTask) {
      await updateTask(editingTask.id, payload);
    } else {
      await addTask(payload);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#171923]/40 p-4 backdrop-blur-[2px]"
      onClick={() => {
        if (!isSubmitting) closeTaskModal();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        className="w-full max-w-lg rounded-2xl border border-[#E8EAF0] bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E8EAF0] px-6 py-4">
          <div>
            <h2
              id="task-modal-title"
              className="text-base font-semibold text-[#171923]"
            >
              {editingTask ? 'Modifier la tâche' : 'Nouvelle tâche'}
            </h2>
            <p className="mt-0.5 text-xs text-[#737B8C]">
              {editingTask
                ? 'Mettez à jour les informations de cette tâche.'
                : 'Ajoutez une tâche à votre tableau Kanban.'}
            </p>
          </div>
          <button
            type="button"
            onClick={closeTaskModal}
            disabled={isSubmitting}
            aria-label="Fermer la fenêtre"
            className="rounded-lg p-1.5 text-[#737B8C] transition-colors hover:bg-[#F7F8FC] hover:text-[#171923]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5" noValidate>
          <div>
            <label
              htmlFor="task-title"
              className="mb-1.5 block text-xs font-medium text-[#171923]"
            >
              Titre <span className="text-[#E05252]">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="Ex. Finaliser la revue UX du tableau"
              maxLength={150}
              autoFocus
              className={`w-full rounded-lg border px-3 py-2 text-sm text-[#171923] placeholder-[#9AA2B1] outline-none transition-colors focus:ring-2 ${
                validationError
                  ? 'border-[#E05252] focus:border-[#E05252] focus:ring-[#E05252]/15'
                  : 'border-[#E8EAF0] focus:border-[#635BFF] focus:ring-[#635BFF]/15'
              }`}
            />
            {validationError && (
              <p role="alert" className="mt-1.5 text-xs text-[#E05252]">
                {validationError}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="task-description"
              className="mb-1.5 block text-xs font-medium text-[#171923]"
            >
              Description <span className="text-[#737B8C]">(facultative)</span>
            </label>
            <textarea
              id="task-description"
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Décrivez le contexte, les critères d'acceptation ou les étapes clés..."
              maxLength={2000}
              className="w-full resize-none rounded-lg border border-[#E8EAF0] px-3 py-2 text-sm text-[#171923] placeholder-[#9AA2B1] outline-none transition-colors focus:border-[#635BFF] focus:ring-2 focus:ring-[#635BFF]/15"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="task-status"
                className="mb-1.5 block text-xs font-medium text-[#171923]"
              >
                Statut
              </label>
              <select
                id="task-status"
                value={status}
                onChange={(event) => setStatus(event.target.value as TaskStatus)}
                className="w-full rounded-lg border border-[#E8EAF0] bg-white px-3 py-2 text-sm text-[#171923] outline-none transition-colors focus:border-[#635BFF] focus:ring-2 focus:ring-[#635BFF]/15"
              >
                {KANBAN_COLUMNS.map((col) => (
                  <option key={col.status} value={col.status}>
                    {col.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="task-priority"
                className="mb-1.5 block text-xs font-medium text-[#171923]"
              >
                Priorité
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(event) =>
                  setPriority(event.target.value as TaskPriority)
                }
                className="w-full rounded-lg border border-[#E8EAF0] bg-white px-3 py-2 text-sm text-[#171923] outline-none transition-colors focus:border-[#635BFF] focus:ring-2 focus:ring-[#635BFF]/15"
              >
                <option value="LOW">Basse</option>
                <option value="MEDIUM">Moyenne</option>
                <option value="HIGH">Haute</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="task-assignee"
              className="mb-1.5 block text-xs font-medium text-[#171923]"
            >
              Membre assigné
            </label>
            <select
              id="task-assignee"
              value={assigneeId}
              onChange={(event) => setAssigneeId(event.target.value)}
              className="w-full rounded-lg border border-[#E8EAF0] bg-white px-3 py-2 text-sm text-[#171923] outline-none transition-colors focus:border-[#635BFF] focus:ring-2 focus:ring-[#635BFF]/15"
            >
              <option value="">Non assignée</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-[#E8EAF0] pt-4">
            <button
              type="button"
              onClick={closeTaskModal}
              disabled={isSubmitting}
              className="rounded-lg border border-[#E8EAF0] bg-white px-4 py-2 text-sm font-medium text-[#171923] transition-colors hover:bg-[#F7F8FC] disabled:opacity-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-lg bg-[#635BFF] px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#635BFF]/30 disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingTask ? 'Enregistrer' : 'Créer la tâche'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
