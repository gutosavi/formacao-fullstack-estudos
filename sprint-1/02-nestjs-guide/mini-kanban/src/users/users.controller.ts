import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly authService: AuthService,
  ) {}

  @Post('/signup')
  create(@Body() createUserDto: CreateUserDto): Promise<User> {
    return this.authService.signUp(createUserDto);
  }

  @Post('/signin')
  signin(@Body() body: CreateUserDto): Promise<User> {
    const { email, password } = body;
    return this.authService.signIn(email, password);
  }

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
