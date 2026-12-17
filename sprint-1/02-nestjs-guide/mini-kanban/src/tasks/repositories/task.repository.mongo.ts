import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Task, TaskStatus } from '../entities/task.entity';
import { TaskMongo } from '../schemas/task.schema';
import { TaskRepository } from './task.repository';

type TaskMongoLean = TaskMongo & {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

type TaskStatusGroup = { status: TaskStatus; tasks: TaskMongoLean[] };
export type TaskGroup = { status: TaskStatus; tasks: Task[] };

export class TaskRepositoryMongo extends TaskRepository {
  constructor(
    @InjectModel(TaskMongo.name) private readonly taskModel: Model<TaskMongo>,
  ) {
    super();
  }

  async findGroupedByStatus(userId: string): Promise<TaskGroup[]> {
    const docs = await this.taskModel.aggregate<TaskStatusGroup>([
      { $match: { userId: new Types.ObjectId(userId) } },
      { $sort: { position: 1 } },
      {
        $group: {
          _id: '$status',
          tasks: { $push: '$$ROOT' },
        },
      },
      { $project: { _id: 0, status: '$_id', tasks: 1 } },
    ]);

    const board = docs.map((doc) => ({
      status: doc.status,
      tasks: doc.tasks.map((task) => this.toDomain(task)),
    }));

    return board;
  }

  async findAllByUser(userId: string): Promise<Task[]> {
    const docs = await this.taskModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ position: 1 })
      .lean();

    return docs.map((doc) => this.toDomain(doc));
  }

  async findAll(): Promise<Task[]> {
    const docs = await this.taskModel.find().lean();
    return docs.map((doc) => this.toDomain(doc));
  }

  async findById(id: string): Promise<Task | null> {
    if (!Types.ObjectId.isValid(id)) return null;

    const doc = await this.taskModel.findById(id).lean();

    return doc ? this.toDomain(doc) : null;
  }

  async create(
    task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<Task> {
    const doc = await this.taskModel.create(task);
    return this.toDomain(doc.toObject());
  }

  async update(task: Task): Promise<Task | null> {
    const { id, ...data } = task;

    const doc = await this.taskModel
      .findByIdAndUpdate(
        id,
        { $set: data },
        { returnDocument: 'after', runValidators: true },
      )
      .lean();

    return doc ? this.toDomain(doc) : null;
  }

  async delete(id: string): Promise<Task | null> {
    const doc = await this.taskModel.findByIdAndDelete(id);

    return doc ? this.toDomain(doc) : null;
  }

  async countByStatus(taskStatus: TaskStatus, userId: string): Promise<number> {
    return this.taskModel.countDocuments({ status: taskStatus, userId });
  }

  private toDomain(doc: TaskMongoLean): Task {
    return {
      id: doc._id.toString(),
      title: doc.title,
      description: doc.description,
      status: doc.status,
      position: doc.position,
      userId: doc.userId.toString(),
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    };
  }
}
