import { TaskPriority, TaskStatus } from '@prisma/client';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class UpdateTaskDto {
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty({ message: 'Le titre ne peut pas être vide.' })
  @MaxLength(150, {
    message: 'Le titre ne peut pas dépasser 150 caractères.',
  })
  title?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MaxLength(2000, {
    message: 'La description ne peut pas dépasser 2000 caractères.',
  })
  description?: string | null;

  @IsOptional()
  @IsEnum(TaskStatus, {
    message: 'Le statut doit être TODO, IN_PROGRESS ou DONE.',
  })
  status?: TaskStatus;

  @IsOptional()
  @IsEnum(TaskPriority, {
    message: 'La priorité doit être LOW, MEDIUM ou HIGH.',
  })
  priority?: TaskPriority;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  assigneeId?: string | null;
}
