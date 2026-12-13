'use client';

import { ArrowUpRight, Mail } from 'lucide-react';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { useKanbanStore } from '@/store/useKanbanStore';

export function TeamView() {
  const users = useKanbanStore((state) => state.users);
  const tasks = useKanbanStore((state) => state.tasks);
  const setSelectedAssigneeId = useKanbanStore(
    (state) => state.setSelectedAssigneeId,
  );
  const setActiveView = useKanbanStore((state) => state.setActiveView);

  const handleViewUserTasks = (userId: string) => {
    setSelectedAssigneeId(userId);
    setActiveView('board');
  };

  if (users.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E8EAF0] bg-white p-8 text-center text-sm text-[#737B8C]">
        Aucun membre n’a été trouvé dans la base de données.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {users.map((user) => {
        const userTasks = tasks.filter((t) => t.assigneeId === user.id);
        const todoCount = userTasks.filter((t) => t.status === 'TODO').length;
        const inProgressCount = userTasks.filter(
          (t) => t.status === 'IN_PROGRESS',
        ).length;
        const doneCount = userTasks.filter((t) => t.status === 'DONE').length;

        return (
          <div
            key={user.id}
            className="flex flex-col justify-between rounded-2xl border border-[#E8EAF0] bg-white p-5 shadow-[0_1px_2px_rgba(23,25,35,0.04)]"
          >
            <div>
              <div className="flex items-center gap-3">
                <UserAvatar name={user.name} size="md" />
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-[#171923]">
                    {user.name}
                  </h3>
                  <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-[#737B8C]">
                    <Mail className="h-3 w-3 shrink-0" />
                    <span className="truncate">{user.email}</span>
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[#F7F8FC] p-2.5 text-center">
                <div>
                  <p className="text-sm font-bold text-[#171923]">
                    {todoCount}
                  </p>
                  <p className="text-[11px] text-[#737B8C]">À faire</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-[#B47010]">
                    {inProgressCount}
                  </p>
                  <p className="text-[11px] text-[#737B8C]">En cours</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-[#16A36A]">
                    {doneCount}
                  </p>
                  <p className="text-[11px] text-[#737B8C]">Terminé</p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleViewUserTasks(user.id)}
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#E8EAF0] bg-white py-2 text-xs font-medium text-[#171923] transition-colors hover:border-[#635BFF]/40 hover:text-[#635BFF]"
            >
              Voir ses tâches ({userTasks.length})
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
