import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { TaskPriority, TaskStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TasksService } from './tasks.service';

describe('TasksService', () => {
  let service: TasksService;

  const prismaMock = {
    task: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
  });

  it('crée une tâche avec les valeurs par défaut (TODO, MEDIUM)', async () => {
    const createdTask = {
      id: 'task-1',
      title: 'Configurer CI',
      description: null,
      status: TaskStatus.TODO,
      priority: TaskPriority.MEDIUM,
      assigneeId: null,
      assignee: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    prismaMock.task.create.mockResolvedValue(createdTask);

    const result = await service.create({ title: 'Configurer CI' });

    expect(prismaMock.task.create).toHaveBeenCalledWith({
      data: {
        title: 'Configurer CI',
        description: null,
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
        assigneeId: null,
      },
      include: { assignee: true },
    });
    expect(result).toEqual(createdTask);
  });

  it("rejette la création si l'utilisateur assigné n'existe pas", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);

    await expect(
      service.create({
        title: 'Tâche assignée',
        assigneeId: 'unknown-user',
      }),
    ).rejects.toThrow(NotFoundException);

    expect(prismaMock.task.create).not.toHaveBeenCalled();
  });

  it('lève une NotFoundException pour une tâche inexistante', async () => {
    prismaMock.task.findUnique.mockResolvedValue(null);

    await expect(service.findOne('inexistant-id')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('met à jour le statut d’une tâche existante', async () => {
    const existingTask = {
      id: 'task-1',
      title: 'Tâche test',
      status: TaskStatus.TODO,
      priority: TaskPriority.HIGH,
      assigneeId: null,
      assignee: null,
    };
    const updatedTask = { ...existingTask, status: TaskStatus.IN_PROGRESS };

    prismaMock.task.findUnique.mockResolvedValue(existingTask);
    prismaMock.task.update.mockResolvedValue(updatedTask);

    const result = await service.updateStatus('task-1', {
      status: TaskStatus.IN_PROGRESS,
    });

    expect(prismaMock.task.update).toHaveBeenCalledWith({
      where: { id: 'task-1' },
      data: { status: TaskStatus.IN_PROGRESS },
      include: { assignee: true },
    });
    expect(result.status).toBe(TaskStatus.IN_PROGRESS);
  });

  it('attribue puis retire un utilisateur sur une tâche', async () => {
    const existingTask = {
      id: 'task-2',
      title: 'Tâche à assigner',
      status: TaskStatus.TODO,
      priority: TaskPriority.LOW,
      assigneeId: null,
      assignee: null,
    };
    const user = { id: 'user-1', name: 'Camille', email: 'camille@test.dev' };

    prismaMock.task.findUnique.mockResolvedValue(existingTask);
    prismaMock.user.findUnique.mockResolvedValue({ id: user.id });
    prismaMock.task.update.mockResolvedValueOnce({
      ...existingTask,
      assigneeId: user.id,
      assignee: user,
    });

    const assigned = await service.assign('task-2', { assigneeId: user.id });
    expect(assigned.assigneeId).toBe(user.id);

    prismaMock.task.update.mockResolvedValueOnce({
      ...existingTask,
      assigneeId: null,
      assignee: null,
    });

    const unassigned = await service.assign('task-2', { assigneeId: null });
    expect(unassigned.assigneeId).toBeNull();
  });

  it('applique les filtres status, assigneeId et search dans findAll', async () => {
    prismaMock.task.findMany.mockResolvedValue([]);

    await service.findAll({
      status: TaskStatus.IN_PROGRESS,
      assigneeId: 'user-1',
      search: 'Kanban',
    });

    expect(prismaMock.task.findMany).toHaveBeenCalledWith({
      where: {
        status: TaskStatus.IN_PROGRESS,
        assigneeId: 'user-1',
        title: { contains: 'Kanban' },
      },
      include: { assignee: true },
      orderBy: { createdAt: 'desc' },
    });
  });

  it('supprime une tâche existante', async () => {
    prismaMock.task.findUnique.mockResolvedValue({ id: 'task-3' });
    prismaMock.task.delete.mockResolvedValue({ id: 'task-3' });

    await service.remove('task-3');

    expect(prismaMock.task.delete).toHaveBeenCalledWith({
      where: { id: 'task-3' },
    });
  });
});
