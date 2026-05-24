import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

// O decorador @Global torna o módulo PrismaModule global para todo o projeto.
// Permitindo qu o PrismaService seja injetado em qualquer outro módulo sem a necessidade de importar.
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
