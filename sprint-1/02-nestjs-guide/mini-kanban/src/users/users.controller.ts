import { Body, Controller, Delete, Get, Param, Patch } from '@nestjs/common';
import { UserDto } from '../auth/dto/user.dto';
import { Serialize } from '../auth/interceptor/serialize.interceptor';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import { UsersService } from './users.service';
@Serialize(UserDto)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll(): Promise<User[]> {
    return this.usersService.findAll();
  }

  @Get('/:id')
  findOne(@Param('id') id: string): Promise<User> {
    return this.usersService.findOne(id);
  }

  @Patch('/:id')
  update(
    @Param('id') id: string,
    @Body() body: UpdateUserDto,
  ): Promise<User | null> {
    return this.usersService.update(id, body);
  }

  @Delete('/:id')
  remove(@Param('id') id: string): Promise<User | null> {
    return this.usersService.remove(id);
  }
}
