/**
 * Módulo: AppError.ts
 * Propósito: Classe customizada para tratamento de erros operacionais da aplicação.
 * Permite definir códigos de status HTTP e mensagens amigáveis.
 */

export class AppError {
  public readonly message: string;
  public readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    this.message = message;
    this.statusCode = statusCode;
  }
}
