/**
 * Módulo: @types/express/index.d.ts
 * Propósito: Sobrescrever a tipagem do Express para incluir o objeto "user" na Request.
 */

declare namespace Express {
  export interface Request {
    user: {
      id: number;
      role: string;
    };
  }
}
