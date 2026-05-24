import { ConflictException, Injectable } from '@nestjs/common';
import { UsersRepository } from './users.repository';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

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

  async create(data: { name: string; email: string; passwordHash: string }) {
    // Verificando se o email existe.
    const existingUser = await this.usersRepository.findByEmail(data.email);
    if (existingUser) {
      throw new ConflictException('Email already exists.');
    }

    // Hash da senha do usuário.
    const passwordHash = await bcrypt.hash(data.passwordHash, 10);

    // criando o usuário.
    const newUser = await this.usersRepository.create({
      name: data.name,
      email: data.email,
      passwordHash,
    });

    const { passwordHash: _, ...userWithoutPassword } = newUser;

    return userWithoutPassword;
  }
}
