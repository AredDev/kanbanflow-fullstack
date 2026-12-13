import { IsNotEmpty, IsString, ValidateIf } from 'class-validator';

export class AssignTaskDto {
  @ValidateIf((_, value: unknown) => value !== null)
  @IsString({ message: "L'identifiant de l'utilisateur doit être une chaîne." })
  @IsNotEmpty({
    message: "L'identifiant de l'utilisateur ne peut pas être vide.",
  })
  assigneeId!: string | null;
}
