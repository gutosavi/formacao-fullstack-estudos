import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { MoveTaskDto } from './dto/move-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task } from './entities/task.entity';
import { TaskService } from './task.service';

@Controller('tasks')
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @Get('/board')
  getBoard(): Promise<Record<string, Task[]>> {
    return this.taskService.getBoard();
  }

  @Get()
  findAll() {
    return this.taskService.findAll();
  }

  @Get('/:id')
  findById(@Param('id') id: string): Promise<Task | null> {
    return this.taskService.findById(id);
  }

  @Post()
  createTask(@Body() body: CreateTaskDto): Promise<Task> {
    return this.taskService.create(body);
  }

  @Patch('/:id')
  updateTask(
    @Param('id') id: string,
    @Body() body: UpdateTaskDto,
  ): Promise<Task | null> {
    return this.taskService.update(id, body);
  }

  @Patch('/:id/move')
  moveTask(
    @Param('id') id: string,
    @Body() body: MoveTaskDto,
  ): Promise<Task | null> {
    return this.taskService.move(id, body);
  }

  @Delete('/:id')
  deleteTask(@Param('id') id: string): Promise<Task | null> {
    return this.taskService.delete(id);
  }
}
