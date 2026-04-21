/**
 * Módulo: UsuarioController.ts
 * Propósito: Lógica de negócio para a entidade de Usuários.
 * Camada profissional de controle que interage com os serviços e retorna respostas HTTP.
 */

import { Request, Response } from 'express';
import { prisma } from '../database/client';
import { AppError } from '../utils/AppError';

export class UsuarioController {
  /**
   * Lista todos os usuários cadastrados.
   */
  async index(request: Request, response: Response) {
    const usuarios = await prisma.usuario.findMany({
      select: {
        uniqueID: true,
        nome: true,
        email: true,
        role: true,
        status: true,
        criadoEm: true
      }
    });

    return response.json(usuarios);
  }

  /**
   * Exemplo de busca de usuário por ID.
   */
  async show(request: Request, response: Response) {
    const { id } = request.params;

    const usuario = await prisma.usuario.findUnique({
      where: { uniqueID: Number(id) }
    });

    if (!usuario) {
      throw new AppError('Usuário não encontrado', 404);
    }

    return response.json(usuario);
  }
}
