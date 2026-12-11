import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthService } from '../auth/auth.service';
import { UsersRepository } from './repositories/users.repository';
import { UsersRepositoryInMemory } from './repositories/users.repository.inMemory';
import { UserMongo, UserSchema } from './schemas/user.schema';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: UserMongo.name, schema: UserSchema }]),
  ],
  controllers: [UsersController],
  providers: [
    AuthService,
    UsersService,
    { provide: UsersRepository, useClass: UsersRepositoryInMemory },
  ],
  exports: [UsersService],
})
export class UsersModule {}
