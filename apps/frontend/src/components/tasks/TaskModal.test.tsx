import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaskModal } from '@/components/tasks/TaskModal';
import { useKanbanStore } from '@/store/useKanbanStore';

describe('TaskModal', () => {
  it('valide le titre obligatoire côté client avant soumission', async () => {
    const user = userEvent.setup();
    const addTask = jest.fn().mockResolvedValue(true);

    useKanbanStore.setState({
      isTaskModalOpen: true,
      editingTask: null,
      defaultModalStatus: 'TODO',
      users: [],
      isSubmitting: false,
      addTask,
    });

    render(<TaskModal />);

    await user.click(screen.getByRole('button', { name: /Créer la tâche/i }));

    expect(
      screen.getByText(/Le titre de la tâche est obligatoire/i),
    ).toBeInTheDocument();
    expect(addTask).not.toHaveBeenCalled();

    // Saisie valide
    await user.type(
      screen.getByLabelText(/Titre/i),
      'Vérifier la persistance SQLite',
    );
    await user.click(screen.getByRole('button', { name: /Créer la tâche/i }));

    expect(addTask).toHaveBeenCalledWith({
      title: 'Vérifier la persistance SQLite',
      description: null,
      status: 'TODO',
      priority: 'MEDIUM',
      assigneeId: null,
    });
  });
});
