import { Module, ValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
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
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true,
      }),
    },
  ],
})
export class TasksModule {}
