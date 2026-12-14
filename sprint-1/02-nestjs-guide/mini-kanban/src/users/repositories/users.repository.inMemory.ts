import { randomUUID } from 'crypto';
import { User } from '../entities/user.entity';
import { UsersRepository } from './users.repository';

export class UsersRepositoryInMemory extends UsersRepository {
  private users: User[] = [];

  async findAll(): Promise<User[]> {
    return [...this.users];
  }

  async findOne(id: string): Promise<User | null> {
    return this.users.find((user) => user.id === id) ?? null;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.users.find((user) => user.email === email) ?? null;
  }

  async findByEmailWithPassword(email: string): Promise<User | null> {
    return this.users.find((user) => user.email === email) ?? null;
  }

  async create(user: Omit<User, 'id'>): Promise<User> {
    const created: User = {
      ...user,
      id: randomUUID(),
    };

    this.users.push(created);
    return created;
  }

  async update(user: User): Promise<User | null> {
    const index = this.users.findIndex((u) => u.id === user.id);
    this.users[index] = user;
    return user;
  }

  async delete(id: string): Promise<User | null> {
    const index = this.users.findIndex((u) => u.id === id);

    if (index === -1) {
      return null;
    }

    return this.users.splice(index, 1)[0];
  }
}
