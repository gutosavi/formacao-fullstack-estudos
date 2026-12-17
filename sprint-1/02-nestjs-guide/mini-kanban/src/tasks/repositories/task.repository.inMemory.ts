import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Task, TaskStatus } from '../entities/task.entity';
import { TaskRepository } from './task.repository';
import { TaskGroup } from './task.repository.mongo';

@Injectable()
export class TaskRepositoryInMemory extends TaskRepository {
  private tasks: Task[] = [];

  async findGroupedByStatus(userId: string): Promise<TaskGroup[]> {
    const tasks = this.tasks
      .filter((t) => t.userId === userId)
      .reduce(
        (acc, t) => {
          if (!acc[t.status]) {
            acc[t.status] = { status: t.status, tasks: [] };
          }
          acc[t.status].tasks.push(t);

          return acc;
        },
        {} as Record<TaskStatus, TaskGroup>,
      );

    return Object.values(tasks);
  }

  async findAllByUser(userId: string): Promise<Task[]> {
    return this.tasks
      .filter((t) => t.userId === userId)
      .toSorted((a, b) => a.position - b.position);
  }

  async findAll(): Promise<Task[]> {
    return [...this.tasks];
  }

  async findById(id: string): Promise<Task | null> {
    return this.tasks.find((t) => t.id === id) ?? null;
  }

  async create(
    task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<Task> {
    const now = new Date();
    const created: Task = {
      ...task,
      id: randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    this.tasks.push(created);
    return created;
  }

  async update(task: Task): Promise<Task> {
    const index = this.tasks.findIndex((t) => t.id === task.id);
    this.tasks[index] = task;
    return task;
  }

  async delete(id: string): Promise<Task | null> {
    const index = this.tasks.findIndex((t) => t.id === id);

    if (index === -1) {
      return null;
    }

    return this.tasks.splice(index, 1)[0];
  }

  async countByStatus(taskStatus: TaskStatus, userId: string): Promise<number> {
    return this.tasks.filter(
      (t) => t.status === taskStatus && t.userId === userId,
    ).length;
  }
}
