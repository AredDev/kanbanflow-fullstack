import { create } from 'zustand';
import { kanbanApi } from '@/services/api';
import {
  ActiveView,
  CreateTaskPayload,
  HealthResponse,
  Task,
  TaskStatus,
  ToastMessage,
  ToastVariant,
  UpdateTaskPayload,
  User,
} from '@/types/kanban';

export interface KanbanState {
  // Domain data
  tasks: Task[];
  users: User[];
  health: HealthResponse | null;

  // Loading & error state
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;

  // Filters & navigation
  searchQuery: string;
  selectedAssigneeId: string; // 'ALL' | 'UNASSIGNED' | userId
  activeView: ActiveView;
  currentUserId: string | null;

  // Modals
  isTaskModalOpen: boolean;
  editingTask: Task | null;
  defaultModalStatus: TaskStatus;
  deletingTask: Task | null;

  // Notifications
  toasts: ToastMessage[];

  // Required typed actions
  fetchTasks: () => Promise<void>;
  fetchUsers: () => Promise<void>;
  fetchHealth: () => Promise<void>;
  addTask: (payload: CreateTaskPayload) => Promise<boolean>;
  updateTask: (id: string, payload: UpdateTaskPayload) => Promise<boolean>;
  moveTask: (id: string, status: TaskStatus) => Promise<void>;
  assignTask: (id: string, assigneeId: string | null) => Promise<void>;
  deleteTask: (id: string) => Promise<boolean>;

  // Filter & UI actions
  setSearchQuery: (query: string) => void;
  setSelectedAssigneeId: (assigneeId: string) => void;
  resetFilters: () => void;
  setActiveView: (view: ActiveView) => void;
  setCurrentUserId: (userId: string) => void;
  openCreateModal: (defaultStatus?: TaskStatus) => void;
  openEditModal: (task: Task) => void;
  closeTaskModal: () => void;
  openDeleteModal: (task: Task) => void;
  closeDeleteModal: () => void;
  pushToast: (title: string, variant: ToastVariant, description?: string) => void;
  dismissToast: (id: string) => void;
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

export const useKanbanStore = create<KanbanState>((set, get) => ({
  tasks: [],
  users: [],
  health: null,

  isLoading: false,
  isSubmitting: false,
  error: null,

  searchQuery: '',
  selectedAssigneeId: 'ALL',
  activeView: 'board',
  currentUserId: null,

  isTaskModalOpen: false,
  editingTask: null,
  defaultModalStatus: 'TODO',
  deletingTask: null,

  toasts: [],

  pushToast: (title, variant, description) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((state) => ({
      toasts: [...state.toasts, { id, title, description, variant }],
    }));

    setTimeout(() => {
      get().dismissToast(id);
    }, 4000);
  },

  dismissToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    }));
  },

  fetchTasks: async () => {
    set({ isLoading: true, error: null });
    try {
      const tasks = await kanbanApi.getTasks();
      set({ tasks, isLoading: false });
    } catch (error) {
      const message = getErrorMessage(
        error,
        'Impossible de charger les tâches.',
      );
      set({ error: message, isLoading: false });
    }
  },

  fetchUsers: async () => {
    try {
      const users = await kanbanApi.getUsers();
      set((state) => ({
        users,
        currentUserId: state.currentUserId ?? users[0]?.id ?? null,
      }));
    } catch (error) {
      get().pushToast(
        'Chargement des membres échoué',
        'error',
        getErrorMessage(error, 'Erreur lors de la récupération des membres.'),
      );
    }
  },

  fetchHealth: async () => {
    try {
      const health = await kanbanApi.getHealth();
      set({ health });
    } catch {
      set({ health: null });
    }
  },

  addTask: async (payload) => {
    set({ isSubmitting: true });
    try {
      const created = await kanbanApi.createTask(payload);
      set((state) => ({
        tasks: [created, ...state.tasks],
        isSubmitting: false,
        isTaskModalOpen: false,
        editingTask: null,
      }));
      get().pushToast('Tâche créée', 'success', `« ${created.title} » a été ajoutée.`);
      return true;
    } catch (error) {
      set({ isSubmitting: false });
      get().pushToast(
        'Création impossible',
        'error',
        getErrorMessage(error, 'Une erreur est survenue lors de la création.'),
      );
      return false;
    }
  },

  updateTask: async (id, payload) => {
    set({ isSubmitting: true });
    try {
      const updated = await kanbanApi.updateTask(id, payload);
      set((state) => ({
        tasks: state.tasks.map((task) => (task.id === id ? updated : task)),
        isSubmitting: false,
        isTaskModalOpen: false,
        editingTask: null,
      }));
      get().pushToast('Tâche mise à jour', 'success', `« ${updated.title} » a été enregistrée.`);
      return true;
    } catch (error) {
      set({ isSubmitting: false });
      get().pushToast(
        'Mise à jour impossible',
        'error',
        getErrorMessage(error, 'Une erreur est survenue lors de la modification.'),
      );
      return false;
    }
  },

  /**
   * Optimistic status update:
   * 1. Snapshot current tasks
   * 2. Immediately update task status in the store
   * 3. Send PATCH /tasks/:id/status to backend
   * 4. Rollback snapshot & show error toast on failure
   */
  moveTask: async (id, status) => {
    const previousTasks = get().tasks;
    const targetTask = previousTasks.find((task) => task.id === id);
    if (!targetTask || targetTask.status === status) return;

    set({
      tasks: previousTasks.map((task) =>
        task.id === id ? { ...task, status } : task,
      ),
    });

    try {
      const updated = await kanbanApi.updateTaskStatus(id, status);
      set((state) => ({
        tasks: state.tasks.map((task) => (task.id === id ? updated : task)),
      }));
    } catch (error) {
      set({ tasks: previousTasks });
      get().pushToast(
        'Déplacement annulé',
        'error',
        getErrorMessage(
          error,
          'Le statut n’a pas pu être mis à jour sur le serveur.',
        ),
      );
    }
  },

  assignTask: async (id, assigneeId) => {
    try {
      const updated = await kanbanApi.assignTask(id, assigneeId);
      set((state) => ({
        tasks: state.tasks.map((task) => (task.id === id ? updated : task)),
      }));
      get().pushToast(
        assigneeId ? 'Membre assigné' : 'Assignation retirée',
        'success',
        updated.assignee
          ? `Assignée à ${updated.assignee.name}.`
          : 'La tâche n’est plus assignée.',
      );
    } catch (error) {
      get().pushToast(
        'Assignation impossible',
        'error',
        getErrorMessage(error, "Impossible de modifier l'assignation."),
      );
    }
  },

  deleteTask: async (id) => {
    set({ isSubmitting: true });
    const targetTitle = get().tasks.find((t) => t.id === id)?.title;
    try {
      await kanbanApi.deleteTask(id);
      set((state) => ({
        tasks: state.tasks.filter((task) => task.id !== id),
        isSubmitting: false,
        deletingTask: null,
      }));
      get().pushToast(
        'Tâche supprimée',
        'success',
        targetTitle ? `« ${targetTitle} » a été supprimée.` : undefined,
      );
      return true;
    } catch (error) {
      set({ isSubmitting: false });
      get().pushToast(
        'Suppression impossible',
        'error',
        getErrorMessage(error, 'La tâche n’a pas pu être supprimée.'),
      );
      return false;
    }
  },

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedAssigneeId: (selectedAssigneeId) => set({ selectedAssigneeId }),
  resetFilters: () => set({ searchQuery: '', selectedAssigneeId: 'ALL' }),
  setActiveView: (activeView) => set({ activeView }),
  setCurrentUserId: (currentUserId) => set({ currentUserId }),

  openCreateModal: (defaultStatus = 'TODO') =>
    set({
      isTaskModalOpen: true,
      editingTask: null,
      defaultModalStatus: defaultStatus,
    }),

  openEditModal: (task) =>
    set({
      isTaskModalOpen: true,
      editingTask: task,
      defaultModalStatus: task.status,
    }),

  closeTaskModal: () =>
    set({
      isTaskModalOpen: false,
      editingTask: null,
    }),

  openDeleteModal: (task) => set({ deletingTask: task }),
  closeDeleteModal: () => set({ deletingTask: null }),
}));

/**
 * Pure selector: derives filtered tasks without storing a duplicate list.
 */
export function selectFilteredTasks(state: KanbanState): Task[] {
  const normalizedQuery = state.searchQuery.trim().toLowerCase();

  return state.tasks.filter((task) => {
    if (state.activeView === 'my-tasks' && state.currentUserId) {
      if (task.assigneeId !== state.currentUserId) {
        return false;
      }
    } else if (state.selectedAssigneeId === 'UNASSIGNED') {
      if (task.assigneeId !== null) {
        return false;
      }
    } else if (state.selectedAssigneeId !== 'ALL') {
      if (task.assigneeId !== state.selectedAssigneeId) {
        return false;
      }
    }

    if (normalizedQuery.length > 0) {
      const matchesTitle = task.title.toLowerCase().includes(normalizedQuery);
      const matchesDesc = (task.description ?? '')
        .toLowerCase()
        .includes(normalizedQuery);
      if (!matchesTitle && !matchesDesc) {
        return false;
      }
    }

    return true;
  });
}

export function selectTasksByStatus(
  state: KanbanState,
  status: TaskStatus,
): Task[] {
  return selectFilteredTasks(state).filter((task) => task.status === status);
}
