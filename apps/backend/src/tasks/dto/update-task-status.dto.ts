import { TaskStatus } from '@prisma/client';
import { IsEnum } from 'class-validator';

export class UpdateTaskStatusDto {
  @IsEnum(TaskStatus, {
    message: 'Le statut doit être TODO, IN_PROGRESS ou DONE.',
  })
  status!: TaskStatus;
}
