import { Module } from '@nestjs/common';
import { TasksModule } from './tasks/task.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [TasksModule, UsersModule, AuthModule],
})
export class AppModule {}
