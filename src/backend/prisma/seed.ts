/**
 * Módulo: seed.ts
 * Propósito: Popular o banco de dados inicial com o usuário administrador padrão.
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = 'admin@sempre';
  const password = 'sempre';
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  console.log('🌱 Iniciando seeding...');

  // Upsert para garantir que não criaremos duplicados se rodar mais de uma vez
  const admin = await prisma.usuario.upsert({
    where: { email },
    update: {},
    create: {
      nome: 'Administrador Worklog',
      email: email,
      password_hash: passwordHash,
      role: 'admin',
      status: 'active'
    },
  });

  console.log(`✅ Usuário administrador criado/verificado: ${admin.email}`);
  console.log('🚀 Seeding concluído com sucesso!');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Erro durante o seeding:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
