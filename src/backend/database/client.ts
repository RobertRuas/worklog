/**
 * Módulo: client.ts (Database)
 * Propósito: Singleton para a instância do Prisma Client.
 * Garante que utilizaremos uma única conexão ao longo de toda a aplicação backend.
 */

import { PrismaClient } from '@prisma/client';

// Criamos a instância única do Prisma (Usando engine library configurado no schema)
export const prisma = new PrismaClient({
  log: ['error', 'warn'],
});
