import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task } from './model/task.model';
import { TaskRepository } from './repository/task.repository';

@Injectable()
export class TaskService {
  constructor(private readonly tasksRepo: TaskRepository) {}
  findAll() {
    return this.tasksRepo.findAll();
  }

  async findById(id: string) {
    const task = await this.tasksRepo.findById(id);

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  async create(dto: CreateTaskDto): Promise<Task> {
    const newTask: Task = {
      id: crypto.randomUUID(),
      title: dto.title,
      description: dto.description || '',
      status: 'TODO',
      position: 0,
      createdAt: new Date(),
    };

    return this.tasksRepo.create(newTask);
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

    // outras regras entrariam aqui, por exemplo:
    // se o status mudou, recalcular a position na nova coluna

    return this.tasksRepo.update(updatedTask);
  }

  async delete(id: string): Promise<void> {
    const task = await this.tasksRepo.findById(id);

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    this.tasksRepo.delete(task.id);
  }
}
