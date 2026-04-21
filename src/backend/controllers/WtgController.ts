/**
 * Módulo: WtgController.ts
 * Propósito: CRUD para Gerenciamento de Elementos WTG (Parâmetros).
 */

import { Request, Response } from 'express';
import { prisma } from '../database/client';
import { AppError } from '../utils/AppError';

export class WtgController {
  async list(request: Request, response: Response) {
    const elementos = await prisma.wtgElemento.findMany({
      orderBy: { descricao: 'asc' }
    });
    return response.json(elementos);
  }

  async create(request: Request, response: Response) {
    const { descricao } = request.body;

    if (!descricao) {
      throw new AppError('A descrição do elemento WTG é obrigatória');
    }

    const elemento = await prisma.wtgElemento.create({
      data: { descricao }
    });

    return response.status(201).json(elemento);
  }

  async update(request: Request, response: Response) {
    const { id } = request.params;
    const { descricao } = request.body;

    const elemento = await prisma.wtgElemento.update({
      where: { uniqueID: Number(id) },
      data: { descricao }
    });

    return response.json(elemento);
  }

  async delete(request: Request, response: Response) {
    const { id } = request.params;
    await prisma.wtgElemento.delete({
      where: { uniqueID: Number(id) }
    });
    return response.status(204).send();
  }
}
