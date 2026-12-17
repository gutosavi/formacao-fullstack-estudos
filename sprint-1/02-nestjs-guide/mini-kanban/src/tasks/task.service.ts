import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { MoveTaskDto } from './dto/move-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task, TaskStatus } from './entities/task.entity';
import { TaskRepository } from './repositories/task.repository';

@Injectable()
export class TaskService {
  constructor(private readonly tasksRepo: TaskRepository) {}

  async getBoard(userId: string): Promise<Record<TaskStatus, Task[]>> {
    const groups = await this.tasksRepo.findGroupedByStatus(userId);

    const board: Record<TaskStatus, Task[]> = {
      TODO: [],
      DOING: [],
      DONE: [],
    };

    for (const group of groups) {
      board[group.status] = group.tasks;
    }

    return board;

    /* E se usar o findAllByUser e filtrando por status:

    const tasks = await this.tasksRepo.findAllByUser(userId);

    const sorted = tasks.toSorted((a, b) => a.position - b.position);

    return {
      TODO: sorted.filter((t) => t.status === 'TODO'),
      DOING: sorted.filter((t) => t.status === 'DOING'),
      DONE: sorted.filter((t) => t.status === 'DONE'),
    };
    */
  }

  async findById(taskId: string, userId: string): Promise<Task> {
    const task = await this.findOwnedTask(taskId, userId);

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  async create(dto: CreateTaskDto, userId: string): Promise<Task> {
    const columnCount = await this.tasksRepo.countByStatus('TODO', userId);
    const title = dto.title.trim();

    const newTask = {
      title,
      description: dto.description || '',
      status: 'TODO' as const,
      userId: userId,
      position: columnCount,
    };

    return this.tasksRepo.create(newTask);
  }

  async move(
    taskId: string,
    dto: MoveTaskDto,
    userId: string,
  ): Promise<Task | null> {
    const task = await this.findOwnedTask(taskId, userId);

    const fromStatus = task.status;
    const fromPosition = task.position;
    const toStatus = dto.status;

    if (fromStatus === toStatus) {
      throw new BadRequestException('Task is already in the target status');
    }

    const allTasksByUser = await this.tasksRepo.findAllByUser(task.userId);

    await this.closeGap(fromStatus, fromPosition, task.userId);

    const newPosition = allTasksByUser.filter(
      (t) => t.status === toStatus,
    ).length;
    const targetPosition = Math.min(dto.position ?? newPosition, newPosition);

    await this.openGap(toStatus, targetPosition, task.userId);

    const moved: Task = {
      ...task,
      status: toStatus,
      position: targetPosition,
      updatedAt: new Date(),
    };

    return this.tasksRepo.update(moved);
  }

  async update(
    taskId: string,
    dto: UpdateTaskDto,
    userId: string,
  ): Promise<Task | null> {
    const task = await this.findOwnedTask(taskId, userId);

    const updatedTask = {
      ...task,
      ...dto,
      updatedAt: new Date(),
    };

    return this.tasksRepo.update(updatedTask);
  }

  async delete(taskId: string, userId: string): Promise<Task | null> {
    const task = await this.findOwnedTask(taskId, userId);

    const fromStatus = task.status;
    const fromPosition = task.position;

    await this.closeGap(fromStatus, fromPosition, task.userId);

    return await this.tasksRepo.delete(task.id);
  }

  private async closeGap(
    fromStatus: TaskStatus,
    fromPosition: number,
    userId: string,
  ): Promise<void> {
    const allTasks = await this.tasksRepo.findAllByUser(userId);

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

  private async openGap(
    toStatus: TaskStatus,
    toPosition: number,
    userId: string,
  ): Promise<void> {
    const allTasks = await this.tasksRepo.findAllByUser(userId);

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

  private async findOwnedTask(taskId: string, userId: string): Promise<Task> {
    const task = await this.tasksRepo.findById(taskId);

    if (!task || task.userId !== userId) {
      throw new NotFoundException('Task not found.');
    }

    return task;
  }
}
