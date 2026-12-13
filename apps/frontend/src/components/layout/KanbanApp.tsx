'use client';

import { useState } from 'react';
import { KanbanBoard } from '@/components/kanban/KanbanBoard';
import { AboutView } from '@/components/layout/AboutView';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { TeamView } from '@/components/layout/TeamView';
import { ConfirmDeleteModal } from '@/components/tasks/ConfirmDeleteModal';
import { TaskModal } from '@/components/tasks/TaskModal';
import { ToastContainer } from '@/components/ui/ToastContainer';
import { useKanbanInit } from '@/hooks/useKanbanInit';
import { useKanbanStore } from '@/store/useKanbanStore';

export function KanbanApp() {
  useKanbanInit();

  const activeView = useKanbanStore((state) => state.activeView);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#F7F8FC] text-[#171923]">
      <Sidebar
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />

        <main className="flex-1 p-4 sm:p-6">
          {(activeView === 'board' || activeView === 'my-tasks') && (
            <KanbanBoard />
          )}
          {activeView === 'team' && <TeamView />}
          {activeView === 'about' && <AboutView />}
        </main>
      </div>

      <TaskModal />
      <ConfirmDeleteModal />
      <ToastContainer />
    </div>
  );
}
