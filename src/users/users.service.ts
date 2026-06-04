import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { UsersRepository } from './users.repository';
import * as bcrypt from 'bcrypt';
import { UserCreateDto } from './dtos/userCreate.dto';
import { UserUpdateDto } from './dtos/userUpdate.dto';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async findAll() {
    const users = await this.usersRepository.findAll();
    return users.map(
      ({ passwordHash, ...userWithoutPassword }) => userWithoutPassword,
    );
  }

  async findByEmail(email: string) {
    return this.usersRepository.findByEmail(email);
  }

  async findById(id: string) {
    // Verificando se o usuario existe.
    const user = await this.usersRepository.findById(id);
    if (!user) return null;
    // retirando a senha do usuario.
    const { passwordHash, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async create(data: UserCreateDto) {
    // Verificando se o email existe.
    const existingUser = await this.usersRepository.findByEmail(data.email);
    if (existingUser) {
      throw new ConflictException('Email already exists.');
    }

    // Hash da senha do usuário.
    const passwordHash = await bcrypt.hash(data.password, 10);

    // criando o usuário.
    const newUser = await this.usersRepository.create({
      name: data.name,
      email: data.email,
      passwordHash,
    });

    const { passwordHash: _, ...userWithoutPassword } = newUser;

    return userWithoutPassword;
  }

  async update(id: string, data: UserUpdateDto) {
    // Verificando se o usuario existe.
    const user = await this.usersRepository.findById(id);

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    const updateData: Partial<{
      name: string;
      email: string;
      passwordHash: string;
    }> = {};

    if (data.name !== undefined) {
      updateData.name = data.name;
    }

    if (data.email !== undefined) {
      // Verificando se o email existe.
      const existingUser = await this.usersRepository.findByEmail(data.email);
      if (existingUser && existingUser.id !== id) {
        throw new ConflictException('Email already exists.');
      }
      updateData.email = data.email;
    }

    if (data.password !== undefined) {
      // Hash da senha do usuário.
      updateData.passwordHash = await bcrypt.hash(data.password, 10);
    }

    const updatedUser = await this.usersRepository.update(id, updateData);

    if (!updatedUser) {
      throw new InternalServerErrorException('Failed to update user.');
    }

    const { passwordHash, ...userWithoutPassword } = updatedUser;

    return userWithoutPassword;
  }

  async remove(id: string) {
    // Verificando se o usuario existe.
    const user = await this.usersRepository.findById(id);

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    const removedUser = await this.usersRepository.remove(id);

    if (!removedUser) {
      throw new InternalServerErrorException('Failed to remove user.');
    }

    const { passwordHash, ...userWithoutPassword } = removedUser;
    return userWithoutPassword;
  }
}
