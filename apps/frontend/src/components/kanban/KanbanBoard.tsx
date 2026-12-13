'use client';

import { useState } from 'react';
import { AlertCircle, RefreshCw, RotateCcw } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { KanbanColumn } from '@/components/kanban/KanbanColumn';
import { KANBAN_COLUMNS } from '@/lib/constants';
import {
  selectFilteredTasks,
  useKanbanStore,
} from '@/store/useKanbanStore';
import { TaskStatus } from '@/types/kanban';

export function KanbanBoard() {
  const isLoading = useKanbanStore((state) => state.isLoading);
  const error = useKanbanStore((state) => state.error);
  const fetchTasks = useKanbanStore((state) => state.fetchTasks);
  const searchQuery = useKanbanStore((state) => state.searchQuery);
  const selectedAssigneeId = useKanbanStore(
    (state) => state.selectedAssigneeId,
  );
  const resetFilters = useKanbanStore((state) => state.resetFilters);
  const filteredTasks = useKanbanStore(useShallow(selectFilteredTasks));

  const [mobileColumn, setMobileColumn] = useState<TaskStatus>('TODO');

  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedAssigneeId !== 'ALL';

  if (isLoading) {
    return (
      <div
        aria-label="Chargement du tableau Kanban"
        className="grid grid-cols-1 gap-5 md:grid-cols-3"
      >
        {KANBAN_COLUMNS.map((col) => (
          <div
            key={col.status}
            className="rounded-2xl border border-[#E8EAF0] bg-[#F2F4F9]/75 p-4"
          >
            <div className="mb-4 h-5 w-28 animate-pulse rounded bg-[#E2E6F0]" />
            <div className="space-y-3">
              {[1, 2].map((item) => (
                <div
                  key={item}
                  className="h-36 animate-pulse rounded-xl border border-[#E8EAF0] bg-white p-4"
                >
                  <div className="h-4 w-16 rounded bg-[#EEF0F6]" />
                  <div className="mt-3 h-4 w-3/4 rounded bg-[#EEF0F6]" />
                  <div className="mt-2 h-3 w-full rounded bg-[#F5F7FB]" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-lg rounded-2xl border border-[#F9D0D0] bg-white p-6 text-center shadow-xs"
      >
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#FDECEC] text-[#E05252]">
          <AlertCircle className="h-5 w-5" />
        </div>
        <h2 className="mt-3 text-base font-semibold text-[#171923]">
          Impossible de charger le tableau
        </h2>
        <p className="mt-1 text-sm text-[#737B8C]">{error}</p>
        <button
          type="button"
          onClick={() => void fetchTasks()}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#635BFF] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#4F46E5]"
        >
          <RefreshCw className="h-4 w-4" />
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E8EAF0] bg-white px-4 py-2.5 text-xs">
          <span className="text-[#525866]">
            <strong>{filteredTasks.length}</strong> tâche
            {filteredTasks.length > 1 ? 's' : ''} correspond
            {filteredTasks.length > 1 ? 'ent' : ''} aux filtres actifs.
          </span>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 font-medium text-[#635BFF] hover:text-[#4F46E5]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Réinitialiser les filtres
          </button>
        </div>
      )}

      {/* Mobile column switcher (< md) */}
      <div className="flex gap-2 rounded-xl border border-[#E8EAF0] bg-white p-1.5 md:hidden">
        {KANBAN_COLUMNS.map((col) => {
          const count = filteredTasks.filter(
            (t) => t.status === col.status,
          ).length;
          const isActive = mobileColumn === col.status;

          return (
            <button
              key={col.status}
              type="button"
              onClick={() => setMobileColumn(col.status)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-[#635BFF] text-white'
                  : 'text-[#525866] hover:bg-[#F7F8FC]'
              }`}
            >
              <span>{col.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-[#F2F4F9] text-[#737B8C]'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Desktop & Tablet: 3 columns / Mobile: active column */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {KANBAN_COLUMNS.map((column) => {
          const columnTasks = filteredTasks.filter(
            (task) => task.status === column.status,
          );
          const hiddenOnMobile = mobileColumn !== column.status;

          return (
            <div
              key={column.status}
              className={hiddenOnMobile ? 'hidden md:block' : 'block'}
            >
              <KanbanColumn column={column} tasks={columnTasks} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
