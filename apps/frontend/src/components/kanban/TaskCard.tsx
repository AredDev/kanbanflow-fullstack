'use client';

import {
  ArrowRightLeft,
  Calendar,
  Pencil,
  Trash2,
  UserCircle2,
} from 'lucide-react';
import { PriorityBadge } from '@/components/ui/PriorityBadge';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { formatShortDate, KANBAN_COLUMNS } from '@/lib/constants';
import { useKanbanStore } from '@/store/useKanbanStore';
import { Task, TaskStatus } from '@/types/kanban';

interface TaskCardProps {
  task: Task;
}

export function TaskCard({ task }: TaskCardProps) {
  const users = useKanbanStore((state) => state.users);
  const moveTask = useKanbanStore((state) => state.moveTask);
  const assignTask = useKanbanStore((state) => state.assignTask);
  const openEditModal = useKanbanStore((state) => state.openEditModal);
  const openDeleteModal = useKanbanStore((state) => state.openDeleteModal);

  return (
    <article className="group rounded-xl border border-[#E8EAF0] bg-white p-4 shadow-[0_1px_2px_rgba(23,25,35,0.04)] transition-all hover:border-[#D0D5E2] hover:shadow-[0_4px_12px_rgba(23,25,35,0.06)]">
      {/* Top row: Priority + Quick Actions */}
      <div className="flex items-center justify-between gap-2">
        <PriorityBadge priority={task.priority} />

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => openEditModal(task)}
            aria-label={`Modifier ${task.title}`}
            title="Modifier la tâche"
            className="rounded-md p-1.5 text-[#737B8C] transition-colors hover:bg-[#F7F8FC] hover:text-[#635BFF]"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => openDeleteModal(task)}
            aria-label={`Supprimer ${task.title}`}
            title="Supprimer la tâche"
            className="rounded-md p-1.5 text-[#737B8C] transition-colors hover:bg-[#FDECEC] hover:text-[#E05252]"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Title & description excerpt */}
      <h3 className="mt-3 text-sm font-semibold leading-snug text-[#171923]">
        {task.title}
      </h3>

      {task.description && (
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#737B8C]">
          {task.description}
        </p>
      )}

      {/* Assignee & Date */}
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#F0F2F7] pt-3">
        <div className="flex min-w-0 items-center gap-2">
          {task.assignee ? (
            <UserAvatar name={task.assignee.name} size="sm" />
          ) : (
            <UserCircle2 className="h-5 w-5 shrink-0 text-[#B0B7C6]" />
          )}

          <select
            aria-label={`Assigner ${task.title}`}
            value={task.assigneeId ?? ''}
            onChange={(event) => {
              const value = event.target.value;
              void assignTask(task.id, value ? value : null);
            }}
            className="max-w-[140px] truncate rounded-md border border-transparent bg-transparent py-0.5 text-xs font-medium text-[#525866] outline-none transition-colors hover:border-[#E8EAF0] hover:bg-[#F7F8FC] focus:border-[#635BFF]"
          >
            <option value="">Non assignée</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-[#737B8C]">
          <Calendar className="h-3 w-3" />
          {formatShortDate(task.createdAt)}
        </span>
      </div>

      {/* Quick status move */}
      <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg bg-[#F7F8FC] px-2.5 py-1.5">
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#737B8C]">
          <ArrowRightLeft className="h-3 w-3" />
          Statut
        </span>
        <select
          aria-label={`Changer le statut de ${task.title}`}
          value={task.status}
          onChange={(event) =>
            void moveTask(task.id, event.target.value as TaskStatus)
          }
          className="rounded-md border border-[#E8EAF0] bg-white px-2 py-0.5 text-xs font-medium text-[#171923] outline-none transition-colors focus:border-[#635BFF]"
        >
          {KANBAN_COLUMNS.map((col) => (
            <option key={col.status} value={col.status}>
              {col.label}
            </option>
          ))}
        </select>
      </div>
    </article>
  );
}
