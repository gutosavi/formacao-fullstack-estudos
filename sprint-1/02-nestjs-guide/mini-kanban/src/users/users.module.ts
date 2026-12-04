import { Module } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { UsersRepository } from './repositories/users.repository';
import { UsersRepositoryInMemory } from './repositories/users.repository.inMemory';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  controllers: [UsersController],
  providers: [
    AuthService,
    UsersService,
    { provide: UsersRepository, useClass: UsersRepositoryInMemory },
  ],
  exports: [UsersService],
})
export class UsersModule {}
