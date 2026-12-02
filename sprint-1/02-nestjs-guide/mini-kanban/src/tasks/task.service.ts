import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { CreateTaskDto } from './dto/create-task.dto';
import { MoveTaskDto } from './dto/move-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task, TaskStatus } from './model/task.model';
import { TaskRepository } from './repository/task.repository';

@Injectable()
export class TaskService {
  constructor(private readonly tasksRepo: TaskRepository) {}

  async getBoard(): Promise<Record<TaskStatus, Task[]>> {
    const tasks = await this.tasksRepo.findAll();
    const sorted = tasks.toSorted((a, b) => a.position - b.position);

    return {
      TODO: sorted.filter((t) => t.status === 'TODO'),
      DOING: sorted.filter((t) => t.status === 'DOING'),
      DONE: sorted.filter((t) => t.status === 'DONE'),
    };
  }

  async findAll(): Promise<Task[]> {
    return await this.tasksRepo.findAll();
  }

  async findById(id: string): Promise<Task> {
    const task = await this.tasksRepo.findById(id);

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  async create(dto: CreateTaskDto): Promise<Task> {
    const columnCount = await this.tasksRepo.countByStatus('TODO');
    const title = dto.title.trim();

    const newTask: Task = {
      id: randomUUID(),
      title,
      description: dto.description || '',
      status: 'TODO',
      position: columnCount,
      createdAt: new Date(),
    };

    return this.tasksRepo.create(newTask);
  }

  async move(id: string, dto: MoveTaskDto): Promise<Task> {
    const task = await this.tasksRepo.findById(id);

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    const fromStatus = task.status;
    const fromPosition = task.position;
    const toStatus = dto.status;

    if (fromStatus === toStatus) {
      throw new BadRequestException('Task is already in the target status');
    }

    const allTasks = await this.tasksRepo.findAll();

    await this.closeGap(fromStatus, fromPosition);

    const newPosition = allTasks.filter((t) => t.status === toStatus).length;
    const targetPosition = Math.min(dto.position ?? newPosition, newPosition);

    await this.openGap(toStatus, targetPosition);

    const moved: Task = {
      ...task,
      status: toStatus,
      position: targetPosition,
      updatedAt: new Date(),
    };

    return this.tasksRepo.update(moved);
  }

  async update(id: string, dto: UpdateTaskDto): Promise<Task> {
    const task = await this.tasksRepo.findById(id);

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    const updatedTask = {
      ...task,
      ...dto,
      updatedAt: new Date(),
      id,
    };

    return this.tasksRepo.update(updatedTask);
  }

  async delete(id: string): Promise<void> {
    const task = await this.tasksRepo.findById(id);

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    const fromStatus = task.status;
    const fromPosition = task.position;

    await this.closeGap(fromStatus, fromPosition);

    this.tasksRepo.delete(task.id);
  }

  async closeGap(fromStatus: string, fromPosition: number): Promise<void> {
    const allTasks = await this.tasksRepo.findAll();

    const behind = allTasks.filter(
      (t) => t.status === fromStatus && t.position > fromPosition,
    );

    for (const t of behind) {
      await this.tasksRepo.update({
        ...t,
        position: t.position - 1,
      });
    }
  }

  async openGap(toStatus: string, toPosition: number): Promise<void> {
    const allTasks = await this.tasksRepo.findAll();

    const ahead = allTasks.filter(
      (t) => t.status === toStatus && t.position >= toPosition,
    );

    for (const t of ahead) {
      await this.tasksRepo.update({
        ...t,
        position: t.position + 1,
      });
    }
  }
}
