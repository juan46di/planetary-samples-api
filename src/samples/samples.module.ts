import { Module } from '@nestjs/common';
import { SamplesController } from './samples.controller.js';
import { SamplesResolver } from './graphql/samples.resolver.js';
import { SamplesService } from './samples.service.js';

/**
 * Módulo de dominio que agrupa los componentes REST y la lógica de negocio
 * para la gestión de muestras planetarias. Exporta {@link SamplesService} para
 * permitir su reutilización en otros módulos (como la API GraphQL).
 */
@Module({
  controllers: [SamplesController],
  providers: [SamplesService, SamplesResolver],
  exports: [SamplesService],
})
export class SamplesModule {}
