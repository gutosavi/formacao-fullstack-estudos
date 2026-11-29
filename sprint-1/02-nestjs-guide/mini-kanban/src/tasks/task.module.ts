import { Module } from '@nestjs/common';
import { TaskRepository } from './repository/task.repository';
import { TaskRepositoryInMemory } from './repository/task.repository.inMemory';
import { TaskController } from './task.controller';
import { TaskService } from './task.service';

@Module({
  imports: [],
  controllers: [TaskController],
  providers: [
    TaskService,
    { provide: TaskRepository, useClass: TaskRepositoryInMemory },
  ],
})
export class TasksModule {}
