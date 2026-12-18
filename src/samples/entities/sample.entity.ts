import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from '../enums/index.js';
import type { ISample } from '../interfaces/sample.interface.js';

/**
 * Entidad de dominio que representa una muestra geológica o anomalía biológica
 * recolectada en la base científica de exploración planetaria.
 */
export class Sample implements ISample {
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

  /**
   * Crea una nueva instancia de {@link Sample} a partir de los datos del dominio.
   *
   * @param data Datos completos de la muestra planetaria.
   */
  constructor(data: ISample) {
    this.id = data.id;
    this.title = data.title;
    this.description = data.description;
    this.status = data.status;
    this.properties = [...data.properties];
    this.collectedAt = data.collectedAt;
    this.sector = data.sector;
  }
}
