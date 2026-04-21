/**
 * Módulo: AuthController.ts
 * Propósito: Gerenciar a autenticação de usuários (Login, Perfil).
 */

import { Request, Response } from 'express';
import { prisma } from '../database/client';
import { AppError } from '../utils/AppError';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'worklog_secret';

export class AuthController {
  /**
   * Realiza o login do usuário e retorna o token JWT.
   */
  async login(request: Request, response: Response) {
    const { email, password } = request.body;

    if (!email || !password) {
      throw new AppError('Email e senha são obrigatórios');
    }

    // Busca o usuário pelo email
    const usuario = await prisma.usuario.findUnique({
      where: { email }
    });

    if (!usuario) {
      throw new AppError('Credenciais inválidas', 401);
    }

    // Verifica a senha
    const passwordMatch = await bcrypt.compare(password, usuario.password_hash);

    if (!passwordMatch) {
      throw new AppError('Credenciais inválidas', 401);
    }

    // Gera o token JWT
    const token = jwt.sign(
      { id: usuario.uniqueID, role: usuario.role },
      JWT_SECRET,
      { expiresIn: '1d' } // Token válido por 1 dia
    );

    return response.json({
      user: {
        id: usuario.uniqueID,
        nome: usuario.nome,
        email: usuario.email,
        role: usuario.role
      },
      token
    });
  }

  /**
   * Retorna os dados do usuário autenticado.
   */
  async me(request: Request, response: Response) {
    const { id } = request.user; // Obtido via Middleware de Autenticação

    const usuario = await prisma.usuario.findUnique({
      where: { uniqueID: id },
      select: {
        uniqueID: true,
        nome: true,
        email: true,
        role: true,
        status: true
      }
    });

    if (!usuario) {
      throw new AppError('Usuário não encontrado', 404);
    }

    return response.json(usuario);
  }
}
