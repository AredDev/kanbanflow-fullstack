'use client';

import { Inbox, Plus } from 'lucide-react';
import { TaskCard } from '@/components/kanban/TaskCard';
import { ColumnConfig } from '@/lib/constants';
import { useKanbanStore } from '@/store/useKanbanStore';
import { Task } from '@/types/kanban';

interface KanbanColumnProps {
  column: ColumnConfig;
  tasks: Task[];
}

export function KanbanColumn({ column, tasks }: KanbanColumnProps) {
  const openCreateModal = useKanbanStore((state) => state.openCreateModal);

  return (
    <section
      aria-label={`Colonne ${column.label}`}
      className="flex flex-col rounded-2xl border border-[#E8EAF0] bg-[#F2F4F9]/75 p-3.5"
    >
      {/* Column Header */}
      <div className="mb-3 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: column.dotColor }}
          />
          <h2 className="text-sm font-semibold text-[#171923]">
            {column.label}
          </h2>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${column.badgeBg} ${column.badgeText}`}
          >
            {tasks.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => openCreateModal(column.status)}
          aria-label={`Ajouter une tâche dans ${column.label}`}
          title={`Ajouter dans ${column.label}`}
          className="rounded-lg p-1 text-[#737B8C] transition-colors hover:bg-white hover:text-[#635BFF]"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Tasks List */}
      <div className="flex flex-1 flex-col gap-3">
        {tasks.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#D6DAE5] bg-white/60 px-4 py-10 text-center">
            <Inbox className="h-6 w-6 text-[#B0B7C6]" />
            <p className="mt-2 text-xs font-medium text-[#737B8C]">
              Aucune tâche dans « {column.label} »
            </p>
          </div>
        ) : (
          tasks.map((task) => <TaskCard key={task.id} task={task} />)
        )}
      </div>

      {/* Quick Add Footer Button */}
      <button
        type="button"
        onClick={() => openCreateModal(column.status)}
        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E8EAF0] bg-white py-2 text-xs font-medium text-[#525866] transition-colors hover:border-[#635BFF]/40 hover:text-[#635BFF]"
      >
        <Plus className="h-3.5 w-3.5" />
        Ajouter une tâche
      </button>
    </section>
  );
}
