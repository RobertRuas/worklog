/**
 * Módulo: RegistroController.ts
 * Propósito: CRUD para Gerenciamento de Registros (Worklogs).
 * Inclui lógica de cálculo de horas e integridade de relações.
 */

import { Request, Response } from 'express';
import { prisma } from '../database/client';
import { AppError } from '../utils/AppError';

export class RegistroController {
  async list(request: Request, response: Response) {
    const { usuarioID, dataInicio, dataFim, rotacaoID } = request.query;

    const registros = await prisma.registro.findMany({
      where: {
        usuarioID: usuarioID ? Number(usuarioID) : undefined,
        rotacaoID: rotacaoID ? Number(rotacaoID) : undefined,
        data: {
          gte: dataInicio ? new Date(String(dataInicio)) : undefined,
          lte: dataFim ? new Date(String(dataFim)) : undefined,
        }
      },
      include: {
        projeto: true,
        projetoTurbina: true,
        wtg_elemento: true,
        escopo: true,
        empresa: true,
        projetoFuncao: true,
        rotacao: true,
        status: true
      },
      orderBy: { data: 'desc' }
    });

    return response.json(registros);
  }

  async create(request: Request, response: Response) {
    const usuarioID = request.user.id;
    const { 
      data, projetoID, projetoTurbinaID, wtg_ElementoID, 
      escopoID, projetoFuncaoID, empresaID, horaEntrada, horaSaida,
      rotacaoID, statusID, observacoes
    } = request.body;

    // Se não houver rotação, buscamos a última ou criamos uma padrão
    let targetRotacaoID = rotacaoID;
    if (!targetRotacaoID) {
      const ultimaRotacao = await prisma.rotacao.findFirst({
        where: { usuarioID },
        orderBy: { criadoEm: 'desc' }
      });

      if (ultimaRotacao) {
        targetRotacaoID = ultimaRotacao.uniqueID;
      } else {
        const novaRotacao = await prisma.rotacao.create({
          data: { usuarioID, descricao: 'Rotação Inicial' }
        });
        targetRotacaoID = novaRotacao.uniqueID;
      }
    }

    const registro = await prisma.registro.create({
      data: {
        usuarioID,
        rotacaoID: targetRotacaoID,
        data: new Date(data),
        projetoID: projetoID ? Number(projetoID) : null,
        projetoTurbinaID: projetoTurbinaID ? Number(projetoTurbinaID) : null,
        wtg_ElementoID: wtg_ElementoID ? Number(wtg_ElementoID) : null,
        escopoID: escopoID ? Number(escopoID) : null,
        projetoFuncaoID: projetoFuncaoID ? Number(projetoFuncaoID) : null,
        empresaID: empresaID ? Number(empresaID) : null,
        statusID: statusID ? Number(statusID) : null,
        observacoes,
        horaEntrada: horaEntrada ? new Date(horaEntrada) : null,
        horaSaida: horaSaida ? new Date(horaSaida) : null,
      }
    });

    return response.status(201).json(registro);
  }

  async update(request: Request, response: Response) {
    const { id } = request.params;
    const { 
      data, projetoID, projetoTurbinaID, wtg_ElementoID, 
      escopoID, projetoFuncaoID, empresaID, horaEntrada, horaSaida,
      statusID, observacoes
    } = request.body;

    const registro = await prisma.registro.update({
      where: { uniqueID: Number(id) },
      data: {
        data: data ? new Date(data) : undefined,
        projetoID: projetoID ? Number(projetoID) : undefined,
        projetoTurbinaID: projetoTurbinaID ? Number(projetoTurbinaID) : undefined,
        wtg_ElementoID: wtg_ElementoID ? Number(wtg_ElementoID) : undefined,
        escopoID: escopoID ? Number(escopoID) : undefined,
        projetoFuncaoID: projetoFuncaoID ? Number(projetoFuncaoID) : undefined,
        empresaID: empresaID ? Number(empresaID) : undefined,
        statusID: statusID ? Number(statusID) : undefined,
        observacoes: observacoes !== undefined ? observacoes : undefined,
        horaEntrada: horaEntrada ? new Date(horaEntrada) : undefined,
        horaSaida: horaSaida ? new Date(horaSaida) : undefined,
      }
    });

    return response.json(registro);
  }

  async delete(request: Request, response: Response) {
    const { id } = request.params;
    await prisma.registro.delete({
      where: { uniqueID: Number(id) }
    });
    return response.status(204).send();
  }
}
