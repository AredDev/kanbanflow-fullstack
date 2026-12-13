'use client';

import { Filter, Menu, Plus, Search, X } from 'lucide-react';
import { useKanbanStore } from '@/store/useKanbanStore';

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

const VIEW_METADATA = {
  board: {
    title: 'Tableau Kanban',
    description:
      'Suivez, priorisez et faites avancer les tâches de votre équipe en temps réel.',
  },
  'my-tasks': {
    title: 'Mes tâches',
    description:
      'Vue focalisée sur les tâches assignées au profil actif sélectionné.',
  },
  team: {
    title: "Membres de l'équipe",
    description:
      'Consultez la charge de travail de chaque membre et filtrez le tableau.',
  },
  about: {
    title: "Informations de l'application",
    description:
      "État de l'API NestJS, architecture technique et pile logicielle.",
  },
} as const;

export function Header({ onOpenMobileMenu }: HeaderProps) {
  const activeView = useKanbanStore((state) => state.activeView);
  const searchQuery = useKanbanStore((state) => state.searchQuery);
  const setSearchQuery = useKanbanStore((state) => state.setSearchQuery);
  const selectedAssigneeId = useKanbanStore(
    (state) => state.selectedAssigneeId,
  );
  const setSelectedAssigneeId = useKanbanStore(
    (state) => state.setSelectedAssigneeId,
  );
  const users = useKanbanStore((state) => state.users);
  const openCreateModal = useKanbanStore((state) => state.openCreateModal);

  const meta = VIEW_METADATA[activeView];
  const showBoardFilters = activeView === 'board' || activeView === 'my-tasks';

  return (
    <header className="border-b border-[#E8EAF0] bg-white px-4 py-4 sm:px-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Ouvrir le menu de navigation"
            className="mt-0.5 rounded-lg border border-[#E8EAF0] p-2 text-[#171923] transition-colors hover:bg-[#F7F8FC] lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#171923]">
              {meta.title}
            </h1>
            <p className="mt-0.5 text-sm text-[#737B8C]">{meta.description}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {showBoardFilters && (
            <>
              {/* Search input */}
              <div className="relative min-w-[200px] flex-1 sm:w-64 sm:flex-initial">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737B8C]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Rechercher une tâche..."
                  aria-label="Rechercher une tâche"
                  className="w-full rounded-lg border border-[#E8EAF0] bg-[#F7F8FC] py-2 pl-9 pr-8 text-sm text-[#171923] placeholder-[#9AA2B1] outline-none transition-colors focus:border-[#635BFF] focus:bg-white focus:ring-2 focus:ring-[#635BFF]/15"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Effacer la recherche"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#737B8C] hover:text-[#171923]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Assignee filter */}
              {activeView === 'board' && (
                <div className="relative flex items-center">
                  <Filter className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#737B8C]" />
                  <select
                    value={selectedAssigneeId}
                    onChange={(event) =>
                      setSelectedAssigneeId(event.target.value)
                    }
                    aria-label="Filtrer par utilisateur"
                    className="rounded-lg border border-[#E8EAF0] bg-white py-2 pl-8 pr-8 text-sm text-[#171923] outline-none transition-colors hover:border-[#D0D5E2] focus:border-[#635BFF] focus:ring-2 focus:ring-[#635BFF]/15"
                  >
                    <option value="ALL">Tous les membres</option>
                    <option value="UNASSIGNED">Non assignées</option>
                    {users.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </>
          )}

          {/* Create Task CTA */}
          <button
            type="button"
            onClick={() => openCreateModal('TODO')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#635BFF] px-3.5 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#635BFF]/30"
          >
            <Plus className="h-4 w-4" />
            <span>Nouvelle tâche</span>
          </button>
        </div>
      </div>
    </header>
  );
}
