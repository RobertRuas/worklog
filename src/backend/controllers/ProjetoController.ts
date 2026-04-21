/**
 * Módulo: ProjetoController.ts
 * Propósito: CRUD de projetos com suporte a mapeamento de valores e links úteis.
 */

import { Request, Response } from 'express';
import { prisma } from '../database/client';
import { AppError } from '../utils/AppError';

export class ProjetoController {
  /**
   * Lista todos os projetos com suporte a URLs e valores.
   */
  async list(request: Request, response: Response) {
    const projetos = await prisma.projeto.findMany({
      orderBy: { criadoEm: 'desc' },
      include: {
        projetoFuncoes: true,
        projetoEscopos: true,
        projetoTurbinas: true,
        projetoUrls: true,
        projetoStatus: true,
        _count: {
          select: { registros: true }
        }
      }
    });

    return response.json(projetos);
  }

  /**
   * Cria projeto com funções padronizadas e valores de escopo.
   */
  async create(request: Request, response: Response) {
    const { nome, pais, flag, projetoFuncoes, projetoEscopos, projetoTurbinas, projetoUrls } = request.body;

    console.log('📝 Criando projeto:', { nome, pais, flag });
    console.log('📊 Funções:', projetoFuncoes);

    if (!nome) {
      throw new AppError('O nome do projeto é obrigatório');
    }

    const projeto = await prisma.projeto.create({
      data: {
        nome,
        pais,
        flag,
        projetoFuncoes: {
          create: (projetoFuncoes || []).map((f: any) => ({ 
            descricao: f.descricao,
            valorHora: f.valorHora || 0
          }))
        },
        projetoEscopos: {
          create: (projetoEscopos || []).map((e: any) => ({ 
            descricao: e.descricao,
            valorAdd: e.valorAdd || 0
          }))
        },
        projetoTurbinas: {
          create: (projetoTurbinas || []).map((t: any) => ({ descricao: t.descricao }))
        },
        projetoUrls: {
          create: (projetoUrls || []).map((u: any) => ({ 
            descricao: u.descricao || 'Link Útil',
            url: u.url 
          }))
        },
        projetoStatus: {
          create: [
            { descricao: 'Work', taxaEmPercent: 100 },
            { descricao: 'Stand-by', taxaEmPercent: 100 },
            { descricao: 'Travel', taxaEmPercent: 100 }
          ]
        }
      }
    });

    console.log('✅ Projeto criado com sucesso:', projeto.uniqueID);
    return response.status(201).json(projeto);
  }

  /**
   * Atualiza e sincroniza relações.
   */
  async update(request: Request, response: Response) {
    const { id } = request.params;
    const { nome, pais, flag, projetoFuncoes, projetoEscopos, projetoTurbinas, projetoUrls, projetoStatus } = request.body;
    const projetoID = Number(id);

    console.log('✏️ Atualizando projeto ID:', projetoID);
    console.log('📊 Funções:', projetoFuncoes);
    console.log('📊 Status:', projetoStatus);

    const projeto = await prisma.$transaction(async (tx) => {
      // Limpeza de relações antigas
      await tx.projetoFuncao.deleteMany({ where: { projetoID } });
      await tx.projetoEscopo.deleteMany({ where: { projetoID } });
      await tx.projetoTurbina.deleteMany({ where: { projetoID } });
      await tx.projetoUrl.deleteMany({ where: { projetoID } });
      await tx.projetoStatus.deleteMany({ where: { projetoID } });

      return await tx.projeto.update({
        where: { uniqueID: projetoID },
        data: {
          nome, pais, flag,
          projetoFuncoes: {
            create: (projetoFuncoes || []).map((f: any) => ({ 
              descricao: f.descricao,
              valorHora: f.valorHora || 0
            }))
          },
          projetoEscopos: {
            create: (projetoEscopos || []).map((e: any) => ({ 
              descricao: e.descricao,
              valorAdd: e.valorAdd || 0
            }))
          },
          projetoTurbinas: {
            create: (projetoTurbinas || []).map((t: any) => ({ descricao: t.descricao }))
          },
          projetoUrls: {
            create: (projetoUrls || []).map((u: any) => ({ 
              descricao: u.descricao || 'Link Útil',
              url: u.url 
            }))
          },
          projetoStatus: {
            create: (projetoStatus || []).map((s: any) => ({ 
              descricao: s.descricao,
              taxaEmPercent: s.valor || 0
            }))
          }
        }
      });
    });

    console.log('✅ Projeto atualizado com sucesso:', projetoID);
    return response.json(projeto);
  }

  async delete(request: Request, response: Response) {
    const { id } = request.params;
    const projetoID = Number(id);

    // Verificar se existem registros vinculados
    const countRegistros = await prisma.registro.count({
      where: { projetoID }
    });

    if (countRegistros > 0) {
      throw new AppError('Não é possível excluir um projeto que possui registros de trabalho vinculados.');
    }

    await prisma.projeto.delete({ where: { uniqueID: projetoID } });
    return response.status(204).send();
  }
}
