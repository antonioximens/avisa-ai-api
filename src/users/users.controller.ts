import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Request,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { UserUpdateDto } from './dtos/userUpdate.dto';
import { UserCreateDto } from './dtos/userCreate.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly userService: UsersService) {}

  // GET /users/
  @Get()
  async index() {
    return this.userService.findAll();
  }

  //GET /users/me
  @Get('/me')
  async showMe(@Request() req) {
    return this.userService.findById(req.user.id);
  }

  // GET /users/:id
  @Get(':id')
  async showById(@Param('id') id: string) {
    return this.userService.findById(id);
  }

  // POST /users
  @Post()
  async create(@Body() createUserDTO: UserCreateDto) {
    return this.userService.create(createUserDTO);
  }

  // PUT /users/:id
  @Put(':id')
  async update(@Param('id') id: string, @Body() updateUserDTO: UserUpdateDto) {
    return this.userService.update(id, updateUserDTO);
  }

  // DELETE /users/:id
  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.userService.remove(id);
  }
}
