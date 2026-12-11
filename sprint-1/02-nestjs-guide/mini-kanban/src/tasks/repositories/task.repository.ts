import { Task, TaskStatus } from '../entities/task.entity';

export abstract class TaskRepository {
  abstract findAll(): Promise<Task[]>;
  abstract findById(id: string): Promise<Task | null>;
  abstract create(
    task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<Task>;
  abstract update(task: Task): Promise<Task | null>;
  abstract delete(id: string): Promise<Task | null>;
  abstract countByStatus(taskStatus: TaskStatus): Promise<number>;
}
