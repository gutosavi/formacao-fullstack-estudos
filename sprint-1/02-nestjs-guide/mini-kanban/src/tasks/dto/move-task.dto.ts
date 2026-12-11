import { IsIn, IsInt, IsOptional, Min } from 'class-validator';
import type { TaskStatus } from '../entities/task.entity';

export class MoveTaskDto {
  @IsIn(['TODO', 'DOING', 'DONE'])
  status: TaskStatus;

  @IsOptional()
  @IsInt()
  @Min(0)
  position?: number;
}
