/**
 * Módulo: usuario.routes.ts
 * Propósito: Definição das rotas HTTP para usuários.
 */

import { Router } from 'express';
import { UsuarioController } from '../controllers/UsuarioController';

const usuarioRoutes = Router();
const usuarioController = new UsuarioController();

// Definição dos Endpoints
usuarioRoutes.get('/', usuarioController.index);
usuarioRoutes.get('/:id', usuarioController.show);

export { usuarioRoutes };
