import { User } from '../entities/user.entity';
import { UserWithPassword } from './users.repository.mongo';

export abstract class UsersRepository {
  abstract findAll(): Promise<User[]>;
  abstract findOne(id: string): Promise<User | null>;
  abstract findByEmail(email: string): Promise<User | null>;
  abstract findByEmailWithPassword(
    email: string,
  ): Promise<UserWithPassword | null>;
  abstract create(user: Omit<User, 'id'>): Promise<User>;
  abstract update(user: User): Promise<User | null>;
  abstract delete(id: string): Promise<User | null>;
}
