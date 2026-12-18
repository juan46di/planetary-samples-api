import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';

/**
 * Interceptor global de AOP encargado de registrar el tráfico entrante,
 * el tiempo de ejecución y los errores tanto en peticiones REST como GraphQL.
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  /**
   * Intercepta cada petición antes y después de la ejecución del controlador o resolver.
   *
   * @param {ExecutionContext} context - Contexto de ejecución de NestJS.
   * @param {CallHandler} next - Siguiente manejador en el ciclo de vida de la petición.
   * @returns {Observable<any>} Flujo de respuesta observado con métricas de tiempo.
   */
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const now = Date.now();
    const contextType = context.getType<string>();

    let operationInfo = '';

    if (contextType === 'http') {
      const request = context.switchToHttp().getRequest();
      operationInfo = `[REST] ${request.method} ${request.url}`;
    } else if (contextType === 'graphql') {
      const handlerName = context.getHandler().name;
      const className = context.getClass().name;
      operationInfo = `[GraphQL] ${className}.${handlerName}`;
    } else {
      operationInfo = `[${contextType.toUpperCase()}] ${context.getHandler().name}`;
    }

    this.logger.log(`--> Inicio: ${operationInfo}`);

    return next.handle().pipe(
      tap(() => {
        const elapsed = Date.now() - now;
        this.logger.log(`<-- Éxito: ${operationInfo} (${elapsed}ms)`);
      }),
      catchError((error) => {
        const elapsed = Date.now() - now;
        this.logger.error(
          `<-- Error: ${operationInfo} (${elapsed}ms) - ${error.message}`,
        );
        throw error;
      }),
    );
  }
}