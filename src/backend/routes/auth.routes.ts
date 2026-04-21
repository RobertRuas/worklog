/**
 * Módulo: auth.routes.ts
 * Propósito: Endpoints relacionados ao fluxo de autenticação.
 */

import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { authMiddleware } from '../middleware/AuthMiddleware';

const authRoutes = Router();
const authController = new AuthController();

// Login (Público)
authRoutes.post('/login', authController.login);

// Me (Protegido)
authRoutes.get('/me', authMiddleware, authController.me);

export { authRoutes };
