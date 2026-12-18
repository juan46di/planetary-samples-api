import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * Filtro global de excepciones para estandarizar las respuestas de error HTTP
 * y registrar incidentes críticos en los logs del servidor.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  /**
   * Captura cualquier excepción no controlada en la aplicación.
   *
   * @param {unknown} exception - Excepción lanzada durante la ejecución.
   * @param {ArgumentsHost} host - Argumentos del contexto actual (HTTP o GraphQL).
   * @returns {void | unknown} Respuesta HTTP formateada o la excepción original para GraphQL.
   */
  catch(exception: unknown, host: ArgumentsHost) {
    // Si es GraphQL, dejamos que Apollo maneje el formato estándar de errores GraphQL
    if (host.getType<string>() === 'graphql') {
      return exception;
    }

    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse =
      exception instanceof HttpException
        ? exception.getResponse()
        : 'Error interno del servidor';

    const message =
      typeof exceptionResponse === 'object' && exceptionResponse !== null
        ? (exceptionResponse as any).message || exceptionResponse
        : exceptionResponse;

    this.logger.error(
      `HTTP ${status} en ${request.method} ${request.url}: ${JSON.stringify(message)}`,
    );

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message,
    });
  }
}