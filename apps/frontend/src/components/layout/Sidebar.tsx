'use client';

import {
  CheckSquare,
  Info,
  Kanban,
  LayoutDashboard,
  Users,
  X,
} from 'lucide-react';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { useKanbanStore } from '@/store/useKanbanStore';
import { ActiveView } from '@/types/kanban';

interface SidebarProps {
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ isMobileOpen, onCloseMobile }: SidebarProps) {
  const activeView = useKanbanStore((state) => state.activeView);
  const setActiveView = useKanbanStore((state) => state.setActiveView);
  const tasks = useKanbanStore((state) => state.tasks);
  const users = useKanbanStore((state) => state.users);
  const currentUserId = useKanbanStore((state) => state.currentUserId);
  const setCurrentUserId = useKanbanStore((state) => state.setCurrentUserId);
  const health = useKanbanStore((state) => state.health);

  const myTasksCount = currentUserId
    ? tasks.filter((task) => task.assigneeId === currentUserId).length
    : 0;

  const currentUser = users.find((u) => u.id === currentUserId) ?? users[0];

  const navItems: Array<{
    id: ActiveView;
    label: string;
    icon: typeof LayoutDashboard;
    count?: number;
  }> = [
    {
      id: 'board',
      label: 'Tableau de bord',
      icon: LayoutDashboard,
      count: tasks.length,
    },
    {
      id: 'my-tasks',
      label: 'Mes tâches',
      icon: CheckSquare,
      count: myTasksCount,
    },
    {
      id: 'team',
      label: "Membres de l'équipe",
      icon: Users,
      count: users.length,
    },
    {
      id: 'about',
      label: "Infos de l'application",
      icon: Info,
    },
  ];

  const handleSelectView = (view: ActiveView) => {
    setActiveView(view);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white">
      <div>
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-[#E8EAF0] px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#635BFF] text-white shadow-xs">
              <Kanban className="h-4 w-4" />
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-[#171923]">
                KanbanFlow
              </span>
              <span className="block text-[11px] text-[#737B8C]">
                Workspace Équipe
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Fermer le menu"
            className="rounded-lg p-1.5 text-[#737B8C] hover:bg-[#F7F8FC] hover:text-[#171923] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="space-y-1 p-3" aria-label="Navigation principale">
          <p className="px-3 pb-1.5 pt-2 text-[11px] font-semibold uppercase tracking-wider text-[#737B8C]">
            Navigation
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectView(item.id)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#EEF0FF] text-[#4F46E5]'
                    : 'text-[#525866] hover:bg-[#F7F8FC] hover:text-[#171923]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 ${
                      isActive ? 'text-[#635BFF]' : 'text-[#737B8C]'
                    }`}
                  />
                  {item.label}
                </span>

                {item.count !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      isActive
                        ? 'bg-white text-[#4F46E5]'
                        : 'bg-[#F7F8FC] text-[#737B8C]'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom status + active profile switcher */}
      <div className="space-y-3 border-t border-[#E8EAF0] p-4">
        <div className="flex items-center justify-between rounded-lg bg-[#F7F8FC] px-3 py-2 text-xs">
          <span className="text-[#737B8C]">API Backend</span>
          <span className="inline-flex items-center gap-1.5 font-medium text-[#171923]">
            <span
              className={`h-2 w-2 rounded-full ${
                health?.status === 'ok' ? 'bg-[#16A36A]' : 'bg-[#E05252]'
              }`}
            />
            {health?.status === 'ok' ? 'Connectée' : 'Hors ligne'}
          </span>
        </div>

        {currentUser && (
          <div className="rounded-xl border border-[#E8EAF0] p-2.5">
            <div className="flex items-center gap-2.5">
              <UserAvatar name={currentUser.name} size="md" />
              <div className="min-w-0 flex-1">
                <label
                  htmlFor="active-user-select"
                  className="block text-[10px] font-medium uppercase tracking-wide text-[#737B8C]"
                >
                  Profil actif (Mes tâches)
                </label>
                <select
                  id="active-user-select"
                  value={currentUser.id}
                  onChange={(event) => setCurrentUserId(event.target.value)}
                  className="mt-0.5 w-full truncate bg-transparent text-xs font-semibold text-[#171923] outline-none"
                >
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#E8EAF0] bg-white lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile / tablet drawer */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-30 flex bg-[#171923]/40 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
        >
          <aside
            className="h-full w-64 border-r border-[#E8EAF0] bg-white shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
