import { Request, Response } from 'express';
import { prisma } from '../database/client';

export class RotacaoController {
  // GET /rotacoes - Lista todas as rotações do usuário autenticado
  async index(req: Request, res: Response) {
    try {
      const usuarioID = (req as any).userId;
      
      const rotacoes = await prisma.rotacao.findMany({
        where: { usuarioID },
        orderBy: { criadoEm: 'desc' }
      });

      return res.json(rotacoes);
    } catch (error) {
      return res.status(500).json({ error: 'Erro ao buscar rotações' });
    }
  }

  // POST /rotacoes - Cria nova rotação
  async create(req: Request, res: Response) {
    try {
      const usuarioID = (req as any).user?.id || (req as any).userId;
      const { descricao } = req.body;

      if (!usuarioID) {
        return res.status(401).json({ error: 'Usuário não autenticado' });
      }

      const rotacao = await prisma.rotacao.create({
        data: {
          usuarioID,
          descricao
        }
      });

      return res.status(201).json(rotacao);
    } catch (error: any) {
      console.error('Erro ao criar rotação:', error);
      return res.status(500).json({ error: error.message || 'Erro ao criar rotação' });
    }
  }

  // DELETE /rotacoes/:id - Exclui rotação
  async delete(req: Request, res: Response) {
    try {
      const id = req.params.id as string;
      const usuarioID = (req as any).userId;

      // Verificar se a rotação pertence ao usuário
      const rotacao = await prisma.rotacao.findFirst({
        where: { uniqueID: parseInt(id), usuarioID }
      });

      if (!rotacao) {
        return res.status(404).json({ error: 'Rotação não encontrada' });
      }

      await prisma.rotacao.delete({
        where: { uniqueID: parseInt(id) }
      });

      return res.json({ message: 'Rotação excluída com sucesso' });
    } catch (error) {
      return res.status(500).json({ error: 'Erro ao excluir rotação' });
    }
  }
}
