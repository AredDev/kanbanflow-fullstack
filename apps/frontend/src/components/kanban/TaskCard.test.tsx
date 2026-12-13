import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaskCard } from '@/components/kanban/TaskCard';
import { useKanbanStore } from '@/store/useKanbanStore';
import { Task, User } from '@/types/kanban';

const mockUser: User = {
  id: 'user-1',
  name: 'Camille Laurent',
  email: 'camille@kanbanflow.dev',
  createdAt: '2026-01-01T10:00:00.000Z',
  updatedAt: '2026-01-01T10:00:00.000Z',
};

const mockTask: Task = {
  id: 'task-1',
  title: 'Préparer la démo technique',
  description: 'Vérifier tous les endpoints et les animations UI.',
  status: 'TODO',
  priority: 'HIGH',
  assigneeId: mockUser.id,
  assignee: mockUser,
  createdAt: '2026-01-05T10:00:00.000Z',
  updatedAt: '2026-01-05T10:00:00.000Z',
};

describe('TaskCard', () => {
  it('affiche le titre, la priorité, la description et permet de déclencher les actions', async () => {
    const user = userEvent.setup();
    const moveTask = jest.fn().mockResolvedValue(undefined);
    const openEditModal = jest.fn();
    const openDeleteModal = jest.fn();

    useKanbanStore.setState({
      users: [mockUser],
      moveTask,
      openEditModal,
      openDeleteModal,
    });

    render(<TaskCard task={mockTask} />);

    expect(screen.getByText('Préparer la démo technique')).toBeInTheDocument();
    expect(
      screen.getByText('Vérifier tous les endpoints et les animations UI.'),
    ).toBeInTheDocument();
    expect(screen.getByText('Haute')).toBeInTheDocument();

    // Changement de statut
    const statusSelect = screen.getByLabelText(
      /Changer le statut de Préparer la démo technique/i,
    );
    await user.selectOptions(statusSelect, 'IN_PROGRESS');
    expect(moveTask).toHaveBeenCalledWith('task-1', 'IN_PROGRESS');

    // Ouverture modale édition
    await user.click(
      screen.getByRole('button', { name: /Modifier Préparer la démo technique/i }),
    );
    expect(openEditModal).toHaveBeenCalledWith(mockTask);

    // Ouverture modale suppression
    await user.click(
      screen.getByRole('button', {
        name: /Supprimer Préparer la démo technique/i,
      }),
    );
    expect(openDeleteModal).toHaveBeenCalledWith(mockTask);
  });
});
