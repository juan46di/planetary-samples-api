import type {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from '../enums/index.js';

/**
 * Contrato base que describe los atributos mínimos requeridos para una muestra
 * geológica o anomalía biológica catalogada en la base científica.
 */
export interface ISample {
  /** Identificador único universal (UUID v4) de la muestra. */
  id: string;

  /** Título breve y descriptivo de la muestra recolectada. */
  title: string;

  /** Descripción científica detallada del hallazgo o anomalía. */
  description: string;

  /** Estado actual del procesamiento de la muestra. */
  status: SampleStatus;

  /** Lista de propiedades detectadas en la muestra. */
  properties: SampleProperty[];

  /** Fecha y hora de recolección en formato ISO 8601. */
  collectedAt: string;

  /** Sector o bioma de exploración donde fue recolectada la muestra. */
  sector: ExplorationSector;
}
