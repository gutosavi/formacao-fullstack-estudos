import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { TasksModule } from './tasks/task.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    TasksModule,
    UsersModule,
    AuthModule,
    MongooseModule.forRoot('mongodb://localhost:27018/mini-kanban'),
    ConfigModule.forRoot({ isGlobal: true }),
  ],
})
export class AppModule {}
