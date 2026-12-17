import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { AuthGuard } from '../auth/guards/auth.guard';
import { CreateTaskDto } from './dto/create-task.dto';
import { MoveTaskDto } from './dto/move-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task, TaskStatus } from './entities/task.entity';
import { TaskService } from './task.service';

@UseGuards(AuthGuard)
@Controller('tasks')
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @Get('/board')
  getBoard(
    @CurrentUser('sub') userId: string,
  ): Promise<Record<TaskStatus, Task[]>> {
    return this.taskService.getBoard(userId);
  }

  @Get('/:id')
  findById(
    @CurrentUser('sub') userId: string,
    @Param('id') id: string,
  ): Promise<Task | null> {
    return this.taskService.findById(id, userId);
  }

  @Post()
  createTask(
    @CurrentUser('sub') userId: string,
    @Body() body: CreateTaskDto,
  ): Promise<Task> {
    return this.taskService.create(body, userId);
  }

  @Patch('/:id')
  updateTask(
    @CurrentUser('sub') userId: string,
    @Param('id') id: string,
    @Body() body: UpdateTaskDto,
  ): Promise<Task | null> {
    return this.taskService.update(id, body, userId);
  }

  @Patch('/:id/move')
  moveTask(
    @CurrentUser('sub') userId: string,
    @Param('id') id: string,
    @Body() body: MoveTaskDto,
  ): Promise<Task | null> {
    return this.taskService.move(id, body, userId);
  }

  @Delete('/:id')
  deleteTask(
    @CurrentUser('sub') userId: string,
    @Param('id') id: string,
  ): Promise<Task | null> {
    return this.taskService.delete(id, userId);
  }
}
