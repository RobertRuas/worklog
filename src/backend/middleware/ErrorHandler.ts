/**
 * Módulo: ErrorHandler.ts
 * Propósito: Middleware global para captura e formatação de erros.
 * Garante que a aplicação não quebre e retorne respostas padronizadas em JSON.
 */

import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';

export function errorHandler(
  error: Error,
  request: Request,
  response: Response,
  next: NextFunction
) {
  // Se for um erro conhecido da nossa classe AppError
  if (error instanceof AppError) {
    return response.status(error.statusCode).json({
      status: 'error',
      message: error.message,
    });
  }

  // Log para o desenvolvedor analisar erros inesperados
  console.error('❌ Internal Error:', error);

  // Erro interno padrão
  return response.status(500).json({
    status: 'error',
    message: 'Internal server error',
  });
}
