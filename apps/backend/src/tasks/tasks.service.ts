import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, TaskPriority, TaskStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AssignTaskDto } from './dto/assign-task.dto';
import { CreateTaskDto } from './dto/create-task.dto';
import { FilterTasksDto } from './dto/filter-tasks.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

const taskInclude = {
  assignee: true,
} satisfies Prisma.TaskInclude;

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(filters: FilterTasksDto) {
    const where: Prisma.TaskWhereInput = {};

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.assigneeId) {
      where.assigneeId =
        filters.assigneeId === 'unassigned' ? null : filters.assigneeId;
    }

    if (filters.search && filters.search.trim().length > 0) {
      where.title = {
        contains: filters.search.trim(),
      };
    }

    return this.prisma.task.findMany({
      where,
      include: taskInclude,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: taskInclude,
    });

    if (!task) {
      throw new NotFoundException(`Tâche introuvable (id: ${id}).`);
    }

    return task;
  }

  async create(dto: CreateTaskDto) {
    if (dto.assigneeId) {
      await this.ensureUserExists(dto.assigneeId);
    }

    return this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description || null,
        status: dto.status ?? TaskStatus.TODO,
        priority: dto.priority ?? TaskPriority.MEDIUM,
        assigneeId: dto.assigneeId ?? null,
      },
      include: taskInclude,
    });
  }

  async update(id: string, dto: UpdateTaskDto) {
    await this.findOne(id);

    if (dto.assigneeId) {
      await this.ensureUserExists(dto.assigneeId);
    }

    return this.prisma.task.update({
      where: { id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.description !== undefined
          ? { description: dto.description || null }
          : {}),
        ...(dto.status !== undefined ? { status: dto.status } : {}),
        ...(dto.priority !== undefined ? { priority: dto.priority } : {}),
        ...(dto.assigneeId !== undefined ? { assigneeId: dto.assigneeId } : {}),
      },
      include: taskInclude,
    });
  }

  async updateStatus(id: string, dto: UpdateTaskStatusDto) {
    await this.findOne(id);

    return this.prisma.task.update({
      where: { id },
      data: { status: dto.status },
      include: taskInclude,
    });
  }

  async assign(id: string, dto: AssignTaskDto) {
    await this.findOne(id);

    if (dto.assigneeId !== null) {
      await this.ensureUserExists(dto.assigneeId);
    }

    return this.prisma.task.update({
      where: { id },
      data: { assigneeId: dto.assigneeId },
      include: taskInclude,
    });
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);

    await this.prisma.task.delete({
      where: { id },
    });
  }

  private async ensureUserExists(userId: string): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!user) {
      throw new NotFoundException(`Utilisateur introuvable (id: ${userId}).`);
    }
  }
}
