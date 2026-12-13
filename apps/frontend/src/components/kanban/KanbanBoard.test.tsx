import { render, screen } from '@testing-library/react';
import { KanbanBoard } from '@/components/kanban/KanbanBoard';
import { useKanbanStore } from '@/store/useKanbanStore';
import { Task } from '@/types/kanban';

const mockTasks: Task[] = [
  {
    id: 'task-1',
    title: 'Tâche à faire',
    description: 'Description 1',
    status: 'TODO',
    priority: 'HIGH',
    assigneeId: null,
    assignee: null,
    createdAt: '2026-01-02T10:00:00.000Z',
    updatedAt: '2026-01-02T10:00:00.000Z',
  },
  {
    id: 'task-2',
    title: 'Tâche en cours',
    description: 'Description 2',
    status: 'IN_PROGRESS',
    priority: 'MEDIUM',
    assigneeId: null,
    assignee: null,
    createdAt: '2026-01-03T10:00:00.000Z',
    updatedAt: '2026-01-03T10:00:00.000Z',
  },
];

describe('KanbanBoard', () => {
  it('rend les 3 colonnes et les tâches filtrées sans boucle de rendu Zustand', () => {
    useKanbanStore.setState({
      tasks: mockTasks,
      users: [],
      isLoading: false,
      error: null,
      searchQuery: '',
      selectedAssigneeId: 'ALL',
      activeView: 'board',
      currentUserId: null,
    });

    render(<KanbanBoard />);

    expect(screen.getByLabelText('Colonne À faire')).toBeInTheDocument();
    expect(screen.getByLabelText('Colonne En cours')).toBeInTheDocument();
    expect(screen.getByLabelText('Colonne Terminé')).toBeInTheDocument();
    expect(screen.getByText('Tâche à faire')).toBeInTheDocument();
    expect(screen.getByText('Tâche en cours')).toBeInTheDocument();
  });
});
