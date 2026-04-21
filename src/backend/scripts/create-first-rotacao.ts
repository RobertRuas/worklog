// Script para criar primeira rotação e associar registros existentes
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔄 Criando primeira rotação T26R01...');

  // Buscar primeiro usuário
  const primeiroUsuario = await prisma.usuario.findFirst();
  
  if (!primeiroUsuario) {
    console.error('❌ Nenhum usuário encontrado!');
    return;
  }

  console.log(`👤 Usuário encontrado: ${primeiroUsuario.nome} (ID: ${primeiroUsuario.uniqueID})`);

  // Verificar se já existe a rotação T26R01
  let rotacao = await prisma.rotacao.findFirst({
    where: {
      usuarioID: primeiroUsuario.uniqueID,
      descricao: 'T26R01'
    }
  });

  if (rotacao) {
    console.log('✅ Rotação T26R01 já existe');
  } else {
    // Criar rotação T26R01
    rotacao = await prisma.rotacao.create({
      data: {
        usuarioID: primeiroUsuario.uniqueID,
        descricao: 'T26R01'
      }
    });
    console.log(`✅ Rotação T26R01 criada (ID: ${rotacao.uniqueID})`);
  }

  // Contar registros sem rotação
  const registrosSemRotacao = await prisma.registro.count({
    where: {
      usuarioID: primeiroUsuario.uniqueID,
      rotacaoID: 0 // registros antigos podem ter valor 0 ou null
    }
  });

  console.log(`📊 Encontrados ${registrosSemRotacao} registros para atualizar...`);

  // Atualizar todos os registros do usuário para usar a rotação T26R01
  const atualizados = await prisma.registro.updateMany({
    where: {
      usuarioID: primeiroUsuario.uniqueID
    },
    data: {
      rotacaoID: rotacao.uniqueID
    }
  });

  console.log(`✅ ${atualizados.count} registros associados à rotação T26R01`);
  console.log('🎉 Migração concluída!');
}

main()
  .catch((e) => {
    console.error('❌ Erro:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
