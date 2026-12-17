import { Task, TaskStatus } from '../entities/task.entity';
import { TaskGroup } from './task.repository.mongo';

export abstract class TaskRepository {
  abstract findGroupedByStatus(userId: string): Promise<TaskGroup[]>;
  abstract findAllByUser(userId: string): Promise<Task[]>;
  abstract findAll(): Promise<Task[]>;
  abstract findById(id: string): Promise<Task | null>;
  abstract create(
    task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<Task>;
  abstract update(task: Task): Promise<Task | null>;
  abstract delete(id: string): Promise<Task | null>;
  abstract countByStatus(
    taskStatus: TaskStatus,
    userId: string,
  ): Promise<number>;
}
