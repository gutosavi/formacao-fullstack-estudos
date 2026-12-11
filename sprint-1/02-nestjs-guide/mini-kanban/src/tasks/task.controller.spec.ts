import { NotFoundException } from '@nestjs/common/exceptions/index.js';
import { Test, TestingModule } from '@nestjs/testing';
import { CreateTaskDto } from './dto/create-task.dto';
import { TaskRepository } from './repositories/task.repository';
import { TaskRepositoryInMemory } from './repositories/task.repository.inMemory';
import { TaskController } from './task.controller';
import { TaskService } from './task.service';

describe('TaskController', () => {
  let taskController: TaskController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [TaskController],
      providers: [
        TaskService,
        { provide: TaskRepository, useClass: TaskRepositoryInMemory },
      ],
    }).compile();

    taskController = app.get<TaskController>(TaskController);
  });

  describe('CRUD operations', () => {
    it('should create a new task (Create & Read)', async () => {
      // Arrange
      const newTask: CreateTaskDto = {
        title: 'Test Task',
        description: 'This is a test task',
      };

      // Act
      const result = await taskController.createTask(newTask);

      // Assert
      expect(result).toHaveProperty('id');
      expect(await taskController.findById(result.id)).toEqual(result);
      expect(await taskController.findAll()).toHaveLength(1);
    });

    it('should move a task to a different status', async () => {
      // Arrange
      const newTask: CreateTaskDto = {
        title: 'Test Task',
        description: 'This is a test task',
      };

      const createdTask = await taskController.createTask(newTask);
      expect(createdTask.status).toBe('TODO');

      const movedTask = await taskController.moveTask(createdTask.id, {
        status: 'DOING',
        position: 2,
      });

      // Act
      const result = await taskController.updateTask(createdTask.id, movedTask);

      // Assert
      expect(result.status).toBe('DOING');
      expect(result.position).toBe(0); // Position should be adjusted to 0 since it's the first task in the DOING column
      expect(await taskController.findById(createdTask.id)).toEqual(result);
    });

    it('should delete an existing task', async () => {
      // Arrange
      const newTask: CreateTaskDto = {
        title: 'Test Task',
        description: 'This is a test task',
      };

      const createdTask = await taskController.createTask(newTask);

      // Act
      const result = await taskController.deleteTask(createdTask.id);

      // Assert
      expect(result).toBeUndefined();
      expect(taskController.findById(createdTask.id)).rejects.toThrow(
        NotFoundException,
      );
      expect(await taskController.findAll()).toHaveLength(0);
    });

    it('should throw 404 when updating a task that does not exist', async () => {
      await expect(
        taskController.updateTask('non-existent-id', { title: 'Test Task' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw 404 when deleting a task that does not exist', async () => {
      await expect(
        taskController.deleteTask('non-existent-id'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
