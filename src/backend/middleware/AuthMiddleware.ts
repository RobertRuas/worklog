/**
 * Módulo: AuthMiddleware.ts
 * Propósito: Interceptar e validar o token JWT nas rotas protegidas.
 */

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from '../utils/AppError';

interface TokenPayload {
  id: number;
  role: string;
  iat: number;
  exp: number;
}

const JWT_SECRET = process.env.JWT_SECRET || 'worklog_secret';

export function authMiddleware(
  request: Request,
  response: Response,
  next: NextFunction
) {
  const authHeader = request.headers.authorization;

  if (!authHeader) {
    throw new AppError('Token JWT não fornecido', 401);
  }

  // Formato planejado: "Bearer TOKEN"
  const [, token] = authHeader.split(' ');

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Injetamos os dados do usuário na requisição para uso nos controllers
    const { id, role } = decoded as TokenPayload;
    
    request.user = { id, role };

    return next();
  } catch (err) {
    throw new AppError('Token JWT inválido ou expirado', 401);
  }
}
