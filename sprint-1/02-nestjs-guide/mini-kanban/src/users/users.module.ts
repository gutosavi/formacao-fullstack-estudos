import { Module } from '@nestjs/common';
import { UsersRepository } from './repositories/users.repository';
import { UsersRepositoryInMemory } from './repositories/users.repository.inMemory';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  controllers: [UsersController],
  providers: [
    UsersService,
    { provide: UsersRepository, useClass: UsersRepositoryInMemory },
  ],
})
export class UsersModule {}
