/**
 * Módulo: EmpresaController.ts
 * Propósito: CRUD para Gerenciamento de Empresas incluindo Tipo de Contrato.
 */

import { Request, Response } from 'express';
import { prisma } from '../database/client';
import { AppError } from '../utils/AppError';

export class EmpresaController {
  async list(request: Request, response: Response) {
    const empresas = await prisma.empresa.findMany({
      orderBy: { nome: 'asc' }
    });
    return response.json(empresas);
  }

  async create(request: Request, response: Response) {
    const { nome, tipoContrato } = request.body;

    if (!nome) {
      throw new AppError('O nome da empresa é obrigatório');
    }

    const empresa = await prisma.empresa.create({
      data: { 
        nome, 
        tipoContrato: tipoContrato || 'B2B' 
      }
    });

    return response.status(201).json(empresa);
  }

  async update(request: Request, response: Response) {
    const { id } = request.params;
    const { nome, tipoContrato } = request.body;

    const empresa = await prisma.empresa.update({
      where: { uniqueID: Number(id) },
      data: { 
        nome, 
        tipoContrato 
      }
    });

    return response.json(empresa);
  }

  async delete(request: Request, response: Response) {
    const { id } = request.params;
    await prisma.empresa.delete({
      where: { uniqueID: Number(id) }
    });
    return response.status(204).send();
  }
}
