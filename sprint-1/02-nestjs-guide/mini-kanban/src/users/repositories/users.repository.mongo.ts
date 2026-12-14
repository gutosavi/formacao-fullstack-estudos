import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User } from '../entities/user.entity';
import { UserMongo } from '../schemas/user.schema';
import { UsersRepository } from './users.repository';

type UserMongoLean = UserMongo & {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

export type UserWithPassword = User & { password: string };

export class UsersRepositoryMongo extends UsersRepository {
  constructor(
    @InjectModel(UserMongo.name) private readonly userModel: Model<UserMongo>,
  ) {
    super();
  }

  async findAll(): Promise<User[]> {
    const docs = await this.userModel.find().lean();
    return docs.map((doc) => this.toDomain(doc));
  }

  async findOne(id: string): Promise<User | null> {
    if (!Types.ObjectId.isValid(id)) return null;

    const doc = await this.userModel.findById(id).lean();

    return doc ? this.toDomain(doc) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const doc = await this.userModel.findOne({ email }).lean();
    return doc ? this.toDomain(doc) : null;
  }

  async findByEmailWithPassword(
    email: string,
  ): Promise<UserWithPassword | null> {
    const doc = await this.userModel
      .findOne({ email })
      .select('+password')
      .lean();
    return doc ? { ...this.toDomain(doc), password: doc.password } : null;
  }

  async create(user: Omit<User, 'id'>): Promise<User> {
    const doc = await this.userModel.create(user);
    return this.toDomain(doc.toObject());
  }

  async update(user: User): Promise<User | null> {
    const { id, ...data } = user;

    const doc = await this.userModel
      .findByIdAndUpdate(
        id,
        { $set: data },
        { returnDocument: 'after', runValidators: true },
      )
      .lean();

    return doc ? this.toDomain(doc) : null;
  }

  async delete(id: string): Promise<User | null> {
    const doc = await this.userModel.findByIdAndDelete(id);
    return doc ? this.toDomain(doc) : null;
  }

  private toDomain(doc: UserMongoLean) {
    return {
      id: doc._id.toString(),
      name: doc.name,
      email: doc.email,
      password: doc.password,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    };
  }
}
