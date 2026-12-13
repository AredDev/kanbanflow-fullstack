import { kanbanApi } from '@/services/api';
import {
  selectFilteredTasks,
  useKanbanStore,
} from '@/store/useKanbanStore';
import { Task, User } from '@/types/kanban';

jest.mock('@/services/api', () => ({
  kanbanApi: {
    getHealth: jest.fn(),
    getUsers: jest.fn(),
    getTasks: jest.fn(),
    getTask: jest.fn(),
    createTask: jest.fn(),
    updateTask: jest.fn(),
    updateTaskStatus: jest.fn(),
    assignTask: jest.fn(),
    deleteTask: jest.fn(),
  },
}));

const mockedApi = kanbanApi as jest.Mocked<typeof kanbanApi>;

const mockUser: User = {
  id: 'user-1',
  name: 'Camille Laurent',
  email: 'camille@kanbanflow.dev',
  createdAt: '2026-01-01T10:00:00.000Z',
  updatedAt: '2026-01-01T10:00:00.000Z',
};

const mockTasks: Task[] = [
  {
    id: 'task-1',
    title: 'Concevoir le tableau Kanban',
    description: 'Design SaaS 3 colonnes',
    status: 'TODO',
    priority: 'HIGH',
    assigneeId: mockUser.id,
    assignee: mockUser,
    createdAt: '2026-01-02T10:00:00.000Z',
    updatedAt: '2026-01-02T10:00:00.000Z',
  },
  {
    id: 'task-2',
    title: 'Écrire les tests E2E',
    description: 'Couvrir Supertest',
    status: 'IN_PROGRESS',
    priority: 'MEDIUM',
    assigneeId: null,
    assignee: null,
    createdAt: '2026-01-03T10:00:00.000Z',
    updatedAt: '2026-01-03T10:00:00.000Z',
  },
];

describe('useKanbanStore', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useKanbanStore.setState({
      tasks: [],
      users: [mockUser],
      health: null,
      isLoading: false,
      isSubmitting: false,
      error: null,
      searchQuery: '',
      selectedAssigneeId: 'ALL',
      activeView: 'board',
      currentUserId: mockUser.id,
      isTaskModalOpen: false,
      editingTask: null,
      defaultModalStatus: 'TODO',
      deletingTask: null,
      toasts: [],
    });
  });

  it('charge les tâches depuis API via fetchTasks', async () => {
    mockedApi.getTasks.mockResolvedValueOnce(mockTasks);

    await useKanbanStore.getState().fetchTasks();

    const state = useKanbanStore.getState();
    expect(state.tasks).toEqual(mockTasks);
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('calcule les tâches filtrées avec selectFilteredTasks sans dupliquer la liste', () => {
    useKanbanStore.setState({ tasks: mockTasks });

    // Filtre par recherche
    useKanbanStore.getState().setSearchQuery('Kanban');
    expect(selectFilteredTasks(useKanbanStore.getState())).toHaveLength(1);
    expect(selectFilteredTasks(useKanbanStore.getState())[0].id).toBe('task-1');

    // Filtre par tâches non assignées
    useKanbanStore.getState().resetFilters();
    useKanbanStore.getState().setSelectedAssigneeId('UNASSIGNED');
    const unassigned = selectFilteredTasks(useKanbanStore.getState());
    expect(unassigned).toHaveLength(1);
    expect(unassigned[0].id).toBe('task-2');
  });

  it("applique un changement de statut optimiste puis restaure l'état (rollback) en cas d'erreur API", async () => {
    useKanbanStore.setState({ tasks: mockTasks });

    let rejectApi!: (err: Error) => void;
    mockedApi.updateTaskStatus.mockImplementationOnce(
      () =>
        new Promise<Task>((_, reject) => {
          rejectApi = reject;
        }),
    );

    const movePromise = useKanbanStore.getState().moveTask('task-1', 'DONE');

    // Vérifie la mise à jour optimiste immédiate avant la réponse serveur
    expect(
      useKanbanStore.getState().tasks.find((t) => t.id === 'task-1')?.status,
    ).toBe('DONE');

    // Simule un échec API
    rejectApi(new Error('Erreur réseau simulée'));
    await movePromise;

    // Vérifie le rollback + notification d'erreur
    const stateAfterRollback = useKanbanStore.getState();
    expect(
      stateAfterRollback.tasks.find((t) => t.id === 'task-1')?.status,
    ).toBe('TODO');
    expect(stateAfterRollback.toasts).toHaveLength(1);
    expect(stateAfterRollback.toasts[0].variant).toBe('error');
  });

  it('ajoute et supprime une tâche dans le store', async () => {
    const newTask: Task = {
      id: 'task-3',
      title: 'Nouvelle tâche',
      description: 'Créée via store',
      status: 'TODO',
      priority: 'LOW',
      assigneeId: null,
      assignee: null,
      createdAt: '2026-01-04T10:00:00.000Z',
      updatedAt: '2026-01-04T10:00:00.000Z',
    };

    mockedApi.createTask.mockResolvedValueOnce(newTask);
    const created = await useKanbanStore.getState().addTask({
      title: 'Nouvelle tâche',
      description: 'Créée via store',
      priority: 'LOW',
    });

    expect(created).toBe(true);
    expect(useKanbanStore.getState().tasks).toHaveLength(1);

    mockedApi.deleteTask.mockResolvedValueOnce(undefined);
    const deleted = await useKanbanStore.getState().deleteTask('task-3');

    expect(deleted).toBe(true);
    expect(useKanbanStore.getState().tasks).toHaveLength(0);
  });
});
