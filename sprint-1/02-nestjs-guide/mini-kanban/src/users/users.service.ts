import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import { UsersRepository } from './repositories/users.repository';
import { UserWithPassword } from './repositories/users.repository.mongo';

@Injectable()
export class UsersService {
  constructor(private readonly repo: UsersRepository) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const newUser = {
      name: createUserDto.name,
      email: createUserDto.email,
      password: createUserDto.password,
    };

    return await this.repo.create(newUser);
  }

  async findAll(): Promise<User[]> {
    return await this.repo.findAll();
  }

  async findOne(id: string): Promise<User> {
    const user = await this.repo.findOne(id);

    if (!user) throw new NotFoundException('User not found.');

    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.repo.findByEmail(email);
  }

  async findByEmailWithPassword(
    email: string,
  ): Promise<UserWithPassword | null> {
    return await this.repo.findByEmailWithPassword(email);
  }

  async update(id: string, dto: UpdateUserDto): Promise<User | null> {
    const user = await this.repo.findOne(id);

    if (!user) throw new NotFoundException('User not found.');

    const updatedUser: User = {
      ...user,
      ...dto,
      id,
    };

    return this.repo.update(updatedUser);
  }

  async remove(id: string): Promise<User | null> {
    const user = await this.repo.findOne(id);

    if (!user) throw new NotFoundException('User not found');

    return await this.repo.delete(id);
  }
}
