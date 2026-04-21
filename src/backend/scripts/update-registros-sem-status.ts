/**
 * Script para atualizar registros sem statusID
 * Define um status padrão baseado no projeto de cada registro
 */

import { prisma } from '../database/client';

async function updateRegistrosSemStatus() {
  console.log('🔍 Buscando registros sem statusID...');
  
  // Buscar todos os registros que não têm statusID
  const registrosSemStatus = await prisma.registro.findMany({
    where: {
      statusID: null
    },
    include: {
      projeto: {
        include: {
          projetoStatus: true
        }
      }
    }
  });

  console.log(`📊 Encontrados ${registrosSemStatus.length} registros sem status`);

  let atualizados = 0;
  let semProjeto = 0;
  let semStatusDisponivel = 0;

  for (const registro of registrosSemStatus) {
    // Se não tem projeto, pula
    if (!registro.projetoID || !registro.projeto) {
      semProjeto++;
      continue;
    }

    // Pegar o primeiro status disponível do projeto
    const statusDisponiveis = registro.projeto.projetoStatus;
    
    if (statusDisponiveis.length === 0) {
      semStatusDisponivel++;
      console.log(`⚠️  Registro ${registro.uniqueID} - Projeto "${registro.projeto.nome}" não tem status cadastrados`);
      continue;
    }

    // Usar o primeiro status como padrão
    const statusPadrao = statusDisponiveis[0];
    
    await prisma.registro.update({
      where: { uniqueID: registro.uniqueID },
      data: { statusID: statusPadrao.uniqueID }
    });

    atualizados++;
    console.log(`✅ Registro ${registro.uniqueID} atualizado para status: "${statusPadrao.descricao}"`);
  }

  console.log('\n📈 Resumo:');
  console.log(`   ✅ Atualizados: ${atualizados}`);
  console.log(`   ⚠️  Sem projeto: ${semProjeto}`);
  console.log(`   ⚠️  Sem status disponível: ${semStatusDisponivel}`);
  console.log(`   📊 Total processado: ${registrosSemStatus.length}`);
}

updateRegistrosSemStatus()
  .then(() => {
    console.log('\n✨ Concluído!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Erro:', error);
    process.exit(1);
  });
