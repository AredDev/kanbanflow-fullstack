import {
  CreateTaskPayload,
  HealthResponse,
  Task,
  TaskStatus,
  UpdateTaskPayload,
  User,
} from '@/types/kanban';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ||
  'http://localhost:3001';

export class ApiError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError(
      0,
      "Impossible de joindre le serveur API. Vérifiez que le backend NestJS est démarré.",
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  let data: unknown = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  }

  if (!response.ok) {
    let message = `Erreur serveur (${response.status})`;
    if (data && typeof data === 'object' && 'message' in data) {
      const rawMessage = (data as { message?: string | string[] }).message;
      if (Array.isArray(rawMessage)) {
        message = rawMessage.join(' ');
      } else if (typeof rawMessage === 'string') {
        message = rawMessage;
      }
    }
    throw new ApiError(response.status, message);
  }

  return data as T;
}

export const kanbanApi = {
  getHealth(): Promise<HealthResponse> {
    return request<HealthResponse>('/health');
  },

  getUsers(): Promise<User[]> {
    return request<User[]>('/users');
  },

  getTasks(params?: {
    status?: TaskStatus;
    assigneeId?: string;
    search?: string;
  }): Promise<Task[]> {
    const query = new URLSearchParams();
    if (params?.status) query.set('status', params.status);
    if (params?.assigneeId) query.set('assigneeId', params.assigneeId);
    if (params?.search) query.set('search', params.search);
    const qs = query.toString();
    return request<Task[]>(`/tasks${qs ? `?${qs}` : ''}`);
  },

  getTask(id: string): Promise<Task> {
    return request<Task>(`/tasks/${encodeURIComponent(id)}`);
  },

  createTask(payload: CreateTaskPayload): Promise<Task> {
    return request<Task>('/tasks', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateTask(id: string, payload: UpdateTaskPayload): Promise<Task> {
    return request<Task>(`/tasks/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  updateTaskStatus(id: string, status: TaskStatus): Promise<Task> {
    return request<Task>(`/tasks/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  assignTask(id: string, assigneeId: string | null): Promise<Task> {
    return request<Task>(`/tasks/${encodeURIComponent(id)}/assign`, {
      method: 'PATCH',
      body: JSON.stringify({ assigneeId }),
    });
  },

  deleteTask(id: string): Promise<void> {
    return request<void>(`/tasks/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};
