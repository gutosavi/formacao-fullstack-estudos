import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CreateTaskDto } from './dto/create-task.dto';
import { Task, TaskStatus } from './entities/task.entity';
import { TaskRepository } from './repositories/task.repository';
import { TaskGroup } from './repositories/task.repository.mongo';
import { TaskService } from './task.service';

describe('TaskService', () => {
  let service: TaskService;
  const repoMock: jest.Mocked<TaskRepository> = {
    findGroupedByStatus: jest.fn(),
    findAllByUser: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    countByStatus: jest.fn(),
  };

  const existingTask: Task = {
    id: 'test-id',
    title: 'Test Task',
    description: 'Test Description',
    status: 'TODO',
    position: 0,
    userId: 'test-user-id',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TaskService,
        {
          provide: TaskRepository,
          useValue: repoMock,
        },
      ],
    }).compile();

    service = module.get<TaskService>(TaskService);
    jest.resetAllMocks();
  });

  describe('findById', () => {
    it('should return a task if found', async () => {
      // Arrange
      repoMock.findById.mockResolvedValue(existingTask);

      // Act
      const result = await service.findById(
        existingTask.id,
        existingTask.userId,
      );

      // Assert
      expect(repoMock.findById).toHaveBeenCalledWith(existingTask.id);
      expect(result).toEqual(existingTask);
    });

    it('should throw NotFoundException if the task is not found', async () => {
      // Arrange
      repoMock.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(
        service.findById('non-existent-id', 'test-user-id'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException if the task is not owned by the user', async () => {
      // Arrange
      const taskNotOwned: Task = { ...existingTask, userId: 'other-user-id' };
      repoMock.findById.mockResolvedValue(taskNotOwned);

      // Act & Assert
      await expect(
        service.findById(existingTask.id, 'test-user-id'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    const dtoTask: CreateTaskDto = {
      title: 'Test',
      description: 'Test Task',
    };

    it('should create a new task', async () => {
      // Arrange
      repoMock.countByStatus.mockResolvedValue(2);
      repoMock.create.mockImplementation(async (task) => ({
        ...task,
        id: 'new-id',
        userId: 'test-user-id',
        createdAt: new Date(),
        updatedAt: new Date(),
      }));

      // Act
      const result = await service.create(dtoTask, 'test-user-id');

      // Assert
      expect(repoMock.countByStatus).toHaveBeenCalledWith(
        'TODO',
        'test-user-id',
      );
      expect(repoMock.create).toHaveBeenCalledTimes(1);
      expect(repoMock.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: dtoTask.title,
          description: dtoTask.description,
          status: 'TODO',
          position: 2,
          userId: 'test-user-id',
        }),
      );
      expect(result.id).toEqual(expect.any(String));
      expect(result.userId).toBe('test-user-id');
      expect(result.createdAt).toEqual(expect.any(Date));
      expect(result.updatedAt).toEqual(expect.any(Date));
    });

    it('should throw Error when repository fails', async () => {
      // Arrange
      repoMock.countByStatus.mockResolvedValue(2);
      repoMock.create.mockRejectedValue(new Error('Repository error'));

      // Act & Assert
      await expect(service.create(dtoTask, 'test-user-id')).rejects.toThrow(
        'Repository error',
      );
    });
  });

  describe('update', () => {
    it('should update an existing task', async () => {
      // Arrange
      repoMock.findById.mockResolvedValue(existingTask);
      repoMock.update.mockImplementation(async (task) => task);

      // Act
      const result = await service.update(
        existingTask.id,
        {
          title: 'Updated Test Task',
        },
        existingTask.userId,
      );

      // Assert
      expect(repoMock.update).toHaveBeenCalledTimes(1);
      expect(repoMock.update).toHaveBeenCalledWith(
        expect.objectContaining({
          id: existingTask.id,
          status: existingTask.status,
          title: 'Updated Test Task',
          userId: existingTask.userId,
        }),
      );
      expect(result?.createdAt).toEqual(expect.any(Date));
      expect(result?.updatedAt).toEqual(expect.any(Date));
    });

    it('should throw NotFoundException if the task does not exist', async () => {
      // Arrange
      const inexistentId = 'non-existent-id';
      repoMock.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(
        service.update(inexistentId, { title: 'Test task' }, 'test-user-id'),
      ).rejects.toThrow(NotFoundException);
      expect(repoMock.update).not.toHaveBeenCalled();
      expect(repoMock.findById).toHaveBeenCalledWith(inexistentId);
    });
  });

  describe('delete', () => {
    it('should delete an existing task', async () => {
      // Arrange
      repoMock.findById.mockResolvedValue(existingTask);
      repoMock.findAllByUser.mockResolvedValue([existingTask]);

      // Act
      await service.delete(existingTask.id, existingTask.userId);

      // Assert
      expect(repoMock.delete).toHaveBeenCalledTimes(1);
      expect(repoMock.delete).toHaveBeenCalledWith(existingTask.id);
    });

    it('should throw NotFoundException if the task does not exist', async () => {
      // Arrange
      const inexistentId = 'non-existent-id';
      repoMock.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(
        service.delete(inexistentId, 'test-user-id'),
      ).rejects.toThrow(NotFoundException);
      expect(repoMock.delete).not.toHaveBeenCalled();
      expect(repoMock.findById).toHaveBeenCalledWith(inexistentId);
    });

    it('should close the gap in the column after deleting a task', async () => {
      // Arrange
      const tasks: Task[] = [
        { ...existingTask, id: 'ahead-id', status: 'DOING', position: 0 },
        { ...existingTask, id: 'deleted-id', status: 'DOING', position: 1 },
        { ...existingTask, id: 'id-4', status: 'DOING', position: 2 },
        { ...existingTask, id: 'id-3', status: 'DOING', position: 3 },
        { ...existingTask, id: 'other-col', status: 'TODO', position: 5 },
      ];

      repoMock.findAllByUser.mockResolvedValue(tasks);
      repoMock.findById.mockResolvedValue(tasks[1]);

      // Act
      await service.delete(tasks[1].id, tasks[1].userId);

      // Assert
      expect(repoMock.update).toHaveBeenCalledTimes(2);
      expect(repoMock.update).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'id-4',
          position: 1,
        }),
      );
      expect(repoMock.update).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'id-3',
          position: 2,
        }),
      );
      expect(repoMock.update).not.toHaveBeenCalledWith(
        expect.objectContaining({ id: 'ahead-id' }),
      );
      expect(repoMock.delete).toHaveBeenCalledWith(tasks[1].id);
    });
  });

  describe('move', () => {
    it('should move a task to a new position and status', async () => {
      // Arrange
      const taskAtTargetPosition: Task = {
        ...existingTask,
        id: 'doing-task-1',
        status: 'DOING',
        position: 1,
      };

      const tasks: Task[] = [
        existingTask,
        { ...existingTask, id: 'doing-task-0', status: 'DOING', position: 0 },
        taskAtTargetPosition,
      ];

      repoMock.findById.mockResolvedValue(existingTask);
      repoMock.findAllByUser.mockResolvedValue(tasks);
      repoMock.update.mockImplementation(async (task) => task);

      // Act
      const result = await service.move(
        existingTask.id,
        { status: 'DOING', position: 1 },
        existingTask.userId,
      );

      // Assert
      expect(repoMock.update).toHaveBeenCalledWith(
        expect.objectContaining({
          id: taskAtTargetPosition.id,
          position: 2,
        }),
      );
      expect(repoMock.update).toHaveBeenLastCalledWith(
        expect.objectContaining({
          id: existingTask.id,
          status: 'DOING',
          position: 1,
        }),
      );
      expect(result).toEqual(
        expect.objectContaining({
          id: existingTask.id,
          status: 'DOING',
          position: 1,
        }),
      );
    });

    it('should throw NotFoundException if the task does not exist', async () => {
      // Arrange
      const inexistentId = 'non-existent-id';
      repoMock.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(
        service.move(
          inexistentId,
          { status: 'DOING', position: 1 },
          'test-user-id',
        ),
      ).rejects.toThrow(NotFoundException);
      expect(repoMock.update).not.toHaveBeenCalled();
      expect(repoMock.findById).toHaveBeenCalledWith(inexistentId);
    });

    it('should throw NotFoundException if the task is not owned by the user', async () => {
      // Arrange
      const taskNotOwned: Task = { ...existingTask, userId: 'other-user-id' };
      repoMock.findById.mockResolvedValue(taskNotOwned);

      // Act & Assert
      await expect(
        service.move(
          existingTask.id,
          { status: 'DOING', position: 1 },
          'test-user-id',
        ),
      ).rejects.toThrow(NotFoundException);
      expect(repoMock.update).not.toHaveBeenCalled();
      expect(repoMock.findById).toHaveBeenCalledWith(existingTask.id);
    });
  });

  describe('getBoard', () => {
    const tasks: Task[] = [
      { ...existingTask, status: 'TODO', position: 1 },
      { ...existingTask, id: 'test-id-4', status: 'DOING', position: 2 },
      { ...existingTask, id: 'test-id-6', status: 'DONE', position: 2 },
      { ...existingTask, id: 'test-id-2', status: 'TODO', position: 2 },
      { ...existingTask, id: 'test-id-3', status: 'DOING', position: 1 },
      { ...existingTask, id: 'test-id-5', status: 'DONE', position: 1 },
    ];

    const mockingGroupedData: TaskGroup[] = [
      {
        status: 'TODO',
        tasks: [tasks[0], tasks[3]],
      },
      {
        status: 'DOING',
        tasks: [tasks[4], tasks[1]],
      },
      {
        status: 'DONE',
        tasks: [tasks[5], tasks[2]],
      },
    ];

    it('should return a board with tasks grouped by status', async () => {
      // Arrange
      const expectedBoard: Record<TaskStatus, Task[]> = {
        TODO: [tasks[0], tasks[3]],
        DOING: [tasks[4], tasks[1]],
        DONE: [tasks[5], tasks[2]],
      };

      repoMock.findGroupedByStatus.mockResolvedValue(mockingGroupedData);

      // Act
      const board = await service.getBoard('test-user-id');

      // Assert
      expect(board).toEqual(expectedBoard);
      expect(repoMock.findGroupedByStatus).toHaveBeenCalledTimes(1);
    });

    it('should return an empty column if there are no tasks in that column', async () => {
      // Arrange
      repoMock.findGroupedByStatus.mockResolvedValue(
        mockingGroupedData.filter((group) => group.status !== 'DOING'),
      );

      // Act
      const result = await service.getBoard('test-user-id');

      // Assert
      expect(result).toEqual({
        TODO: [tasks[0], tasks[3]],
        DOING: [],
        DONE: [tasks[5], tasks[2]],
      });
    });
  });
});
