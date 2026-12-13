'use client';

import { useEffect } from 'react';
import { useKanbanStore } from '@/store/useKanbanStore';

export function useKanbanInit() {
  const fetchTasks = useKanbanStore((state) => state.fetchTasks);
  const fetchUsers = useKanbanStore((state) => state.fetchUsers);
  const fetchHealth = useKanbanStore((state) => state.fetchHealth);

  useEffect(() => {
    void Promise.all([fetchTasks(), fetchUsers(), fetchHealth()]);
  }, [fetchTasks, fetchUsers, fetchHealth]);
}
